import { AbstractService } from '@common/abstract.service';
import { OrderConstant } from '@common/constants';
import { AssignmentStatus } from '@common/constants/assignment.constant';
import { NegotiationStatus } from '@common/constants/negotiation.constant';
import { RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { CommonException, NegotiationException, PriceException } from '@common/errors';
import { generateException } from '@common/utils/error.utils';
import { getCurrentUser } from '@common/utils/request-context';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AssignmentService from '@modules/assignment/assignment.service';
import PriceService from '@modules/price/price.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import keyBy from 'lodash/keyBy';
import { DeepPartial, FindConditions, In, Repository } from 'typeorm';

import NegotiationSortFields from './dto/NegotiationSortFields';
import NegotiationEntity from './negotiation.entity';

@Injectable()
export default class NegotiationService extends AbstractService<NegotiationEntity> {
  constructor(
    @InjectRepository(NegotiationEntity)
    private _negotiationRepository: Repository<NegotiationEntity>,
    @Inject(forwardRef(() => AssignmentService))
    private readonly _assignmentService: AssignmentService,
    private readonly _userService: UserService,
    private readonly _priceService: PriceService,
    @InjectRepository(AppointmentEntity)
    private readonly _appointmentRepository: Repository<AppointmentEntity>,
  ) {
    super(_negotiationRepository);
  }

  public async create(doc: DeepPartial<NegotiationEntity>): Promise<NegotiationEntity> {
    const user = getCurrentUser();

    const negotiation = this._negotiationRepository.create(doc);
    if (!user) {
      throw new BadRequestException(generateException('User', CommonException.REQUIRED));
    }

    const errors = await validate(negotiation);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    if (!negotiation.user) {
      negotiation.user = user.id;
    }
    const assignment = await this._assignmentService.findOne(
      {
        id: doc.assignment,
      },
      { relations: ['appointment', 'price'] },
    );
    if (!assignment) {
      throw new Error(generateException('Assignment', CommonException.NOT_FOUND));
    }
    // Accepting negotiation need price as well
    const isAcceptedNegotiation = negotiation.status === NegotiationStatus.ACCEPTED;
    const latestPartnerNegotiation = await this.findLatestPartnerNegotiation(assignment.id, user);
    if (isAcceptedNegotiation) {
      const currentAssignmentPrice = assignment.price;
      if (!currentAssignmentPrice) {
        throw new Error(PriceException.CAN_NOT_GET_PRICE);
      }

      /* When accept partner negotiation, the current negotiation gets price from latest partner negotiation
       ,otherwise getting from assignment (first accept without negotiation) */
      const hasPartnerNegotiationPrice = latestPartnerNegotiation?.desiredPrice;
      if (hasPartnerNegotiationPrice) {
        negotiation.desiredPrice = latestPartnerNegotiation.desiredPrice;
      } else {
        const assignmentAppointment = assignment.appointment as unknown as AppointmentEntity;
        const assignmentPriceByAppointmentType = this._priceService.getPriceByAppointmentType(
          assignmentAppointment,
          currentAssignmentPrice,
        );
        negotiation.desiredPrice = assignmentPriceByAppointmentType.notaryOffer;
      }
    }

    const savedNegotiation = await this._negotiationRepository.save(negotiation);
    await this.updateAssignmentStatusByNegotiation(savedNegotiation, user);
    return savedNegotiation;
  }

  public async update(
    filter: FindConditions<NegotiationEntity>,
    updatedDoc: DeepPartial<NegotiationEntity>,
  ): Promise<NegotiationEntity> {
    const user = getCurrentUser();
    const doc = await this.findOne(filter);
    const createdByUser = await this._userService.findOne({
      id: doc.user,
    });

    // only partner can update status
    if (updatedDoc.status && user.role === createdByUser.role) {
      throw new Error(NegotiationException.CAN_NOT_UPDATE_YOUR_NEGOTIATION_STATUS);
    }

    Object.keys(updatedDoc).forEach((key) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    return this.repository.save(doc);
  }

  async findLatestPartnerNegotiation(assignmentId: string, user: UserEntity): Promise<NegotiationEntity> {
    const assignment = await this._assignmentService.findOne({
      id: assignmentId,
    });
    if (!assignment) {
      throw new Error(generateException('Assignment', CommonException.IS_NOT_VALID));
    }
    /**
     *  In case: current user is notary,multiple clients can be assigned to the transaction
     * Therefore: we have to find the latest negotiation of one of them to know the latest partner' negotiation
     */
    if (user.role === RoleType.NOTARY) {
      return this._negotiationRepository
        .createQueryBuilder('negotiation')
        .innerJoinAndSelect('negotiation.user', 'user')
        .innerJoinAndSelect('negotiation.assignment', 'assignment')
        .where('assignment.id = :assignmentId', { assignmentId })
        .andWhere('user.role != :role', {
          role: RoleType.NOTARY,
        })
        .orderBy('negotiation.createdAt', OrderConstant.DESC)
        .getOne() as any;
    }
    // In case: current user is client,find latest negotiation of the notary
    return this.findOne(
      {
        assignment: assignmentId,
        user: assignment.notary,
      },
      {
        order: {
          createdAt: OrderConstant.DESC,
        },
      },
    );
  }

  async updateAssignmentStatusByNegotiation(doc: NegotiationEntity, user: UserEntity): Promise<void> {
    const assignment = await this._assignmentService.findOne(
      {
        id: doc.assignment,
      },
      { relations: ['price'] },
    );
    const updateAssignmentStatus = async (status: AssignmentStatus) => {
      await this._assignmentService.update(
        {
          id: assignment.id,
        },
        {
          status,
        },
      );
    };
    switch (doc.status) {
      case NegotiationStatus.PENDING:
        if (assignment.status === AssignmentStatus.PENDING) {
          await updateAssignmentStatus(AssignmentStatus.NEGOTIATING);
        }
        break;
      case NegotiationStatus.REJECTED:
        await updateAssignmentStatus(AssignmentStatus.REJECTED);
        break;
      case NegotiationStatus.ACCEPTED: {
        const latestPartnerNegotiation = await this.findLatestPartnerNegotiation(assignment.id, user);
        const isNotary = user.role === RoleType.NOTARY;
        const assignmentPrice = assignment.price;
        if (!assignmentPrice) {
          throw Error(generateException('Assignment', PriceException.CAN_NOT_GET_PRICE));
        }
        // Incase the acceptance without negotiate about price
        const isFirstAcceptedNegotiation =
          !latestPartnerNegotiation || latestPartnerNegotiation.status !== NegotiationStatus.ACCEPTED;
        if (isFirstAcceptedNegotiation) {
          const status = isNotary ? AssignmentStatus.NEGOTIATING : AssignmentStatus.APPROVED;
          await updateAssignmentStatus(status);
          // Update assignment price in case client accept first notary's negotiation
          if (!isNotary && latestPartnerNegotiation) {
            await this._priceService.update(
              {
                id: assignmentPrice.id,
              },
              {
                notaryRONOffer: latestPartnerNegotiation.desiredPrice,
                notaryInPersonOffer: latestPartnerNegotiation.desiredPrice,
              },
            );
          }
          return;
        }
        // Incase second acceptance, need both side acceptance
        const isOneSideAccepted = latestPartnerNegotiation.status !== NegotiationStatus.ACCEPTED;
        if (isOneSideAccepted) {
          throw new Error(NegotiationException.CAN_NOT_FIND_PARTNER_NEGOTIATION);
        }
        // If partner accepted, the assignment is approved
        await updateAssignmentStatus(AssignmentStatus.APPROVED);
        // Update price for the assignment
        await this._priceService.update(
          {
            id: assignmentPrice.id,
          },
          {
            notaryRONOffer: latestPartnerNegotiation.desiredPrice,
            notaryInPersonOffer: latestPartnerNegotiation.desiredPrice,
          },
        );
      }
    }
  }

  async findAndCountNegotiationsInNotaryAssignment({
    assignmentId,
    order,
    pageOptionsDto,
  }: {
    assignmentId: string;
    order?: NegotiationSortFields;
    pageOptionsDto?: PageOptionsDto;
  }): Promise<[NegotiationEntity[]?, number?]> {
    if (!assignmentId) {
      return [[], 0];
    }
    const assignment = await this._assignmentService.findOne({ id: assignmentId });
    const currentAppointment = await this._appointmentRepository
      .createQueryBuilder('appointment')
      .where('appointment.id = :appointmentId', {
        appointmentId: assignment.appointment,
      })
      .innerJoinAndSelect('appointment.assignments', 'assignment', 'assignment.notary = :notaryId', {
        notaryId: assignment.notary,
      })
      .getOne();

    if (!currentAppointment?.assignments?.length) {
      return [];
    }

    const currentAppointmentAssignmentIds = currentAppointment.assignments.map(
      (appointmentAssignment) => appointmentAssignment.id,
    );
    const pageFilter: {
      take?: number;
      skip?: number;
    } = {};

    if (pageOptionsDto) {
      pageFilter.take = pageOptionsDto.take;
      pageFilter.skip = pageOptionsDto.skip;
    }
    // Get all negotiations of notary in the current appointment
    return this.findAndCount({
      order,
      where: {
        assignment: In(currentAppointmentAssignmentIds),
      },
      ...pageFilter,
    });
  }

  async findLatestNegotiation(assignmentId: string): Promise<NegotiationEntity> {
    return this.findOne(
      {
        assignment: assignmentId,
      },
      {
        order: {
          createdAt: OrderConstant.DESC,
        },
      },
    );
  }

  createLoader() {
    return {
      resolveLatestNegotiation: new DataLoader(async (assignmentIds: string[]) => {
        const result = await this._negotiationRepository.find({
          where: { assignment: In(assignmentIds) },
          //   order: { createdAt: 'DESC' },
          relations: ['assignment'],
        });
        const resultGroupBy = keyBy(result, (n: any) => n.assignment.id);

        return assignmentIds.map((id) => {
          return resultGroupBy[id];
        });
      }),
    };
  }
}
