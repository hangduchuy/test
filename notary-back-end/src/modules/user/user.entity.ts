import { IAddress } from '@interfaces/IAddress';
import { INotificationSettings } from '@interfaces/INotification';
import { IEmailDisable } from '@interfaces/ISparkPost';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import CompanyEntity from '@modules/company/company.entity';
import { ElasticSearchEntityFields } from '@modules/elasticsearch/utils';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import LocationEntity from '@modules/location/location.entity';
import LoggerEntity from '@modules/logger/logger.entity';
import MessageEntity from '@modules/message/message.entity';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import UserReviewEntity from '@modules/userReview/userReview.entity';
import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import UserToGroupEntity from '@modules/userToGroup/userToGroup.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, OneToOne, RelationId } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import { UserConstant } from '../../common/constants';
import ContactEntity from '../contact/contact.entity';
import DocumentEntity from '../document/document.entity';
import EmailEntity from '../email/email.entity';
import FileEntity from '../file/file.entity';
import TokenEntity from '../token/token.entity';
import WorkdayEntity from '../workday/workday.entity';

registerEnumType(UserConstant.RoleType, { name: 'RoleType' });
registerEnumType(UserConstant.StatusType, { name: 'StatusType' });
registerEnumType(UserConstant.CompanyRoleType, { name: 'CompanyRoleType' });

@Entity({ name: 'users' })
@ObjectType('User')
export class UserEntity extends AbstractEntity implements ElasticSearchEntityFields {
  @Column({ unique: true })
  @Field()
  email: string;

  @Column()
  // @Field({ nullable: true })
  password: string;

  @Column({ type: 'enum', enum: UserConstant.RoleType, default: UserConstant.RoleType.CLIENT })
  @Field(() => UserConstant.RoleType)
  role: UserConstant.RoleType;

  @Column({
    type: 'enum',
    enum: UserConstant.StatusType,
    default: UserConstant.StatusType.SENT,
    enumName: 'user_status_enum',
  })
  @Field(() => UserConstant.StatusType)
  status: UserConstant.StatusType;

  @Column({ nullable: true })
  @Field({ nullable: true })
  firstName?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  lastName?: string;

  get fullName(): string {
    return `${this.firstName || ''}${(this.firstName as any)?.length > 0 && (this.lastName as any)?.length > 0 ? ' ' : ''}${
      this.lastName || ''
    }`;
  }

  @OneToOne(() => FileEntity, { cascade: ['soft-remove', 'update', 'recover'], nullable: true })
  @JoinColumn()
  @Field(() => FileEntity, { nullable: true })
  avatar?: FileEntity;

  @OneToMany(() => WorkdayEntity, (workday) => workday.user, { nullable: true })
  @Field(() => [WorkdayEntity], { nullable: true })
  availability?: WorkdayEntity[];

  @Column({ nullable: true })
  @Field({ nullable: true })
  availabilityTimezone?: string;

  @OneToMany(() => EmailEntity, (email) => email.user, { nullable: true, cascade: true })
  @Field(() => [EmailEntity], { nullable: true })
  otherEmails?: EmailEntity[];

  @OneToMany(() => ContactEntity, (contact) => contact.user, { nullable: true, cascade: true })
  @Field(() => [ContactEntity], { nullable: true })
  contacts?: ContactEntity[];

  @OneToMany(() => FileEntity, (file) => file.user, { nullable: true })
  @Field(() => [FileEntity], { nullable: true })
  files?: FileEntity[];

  @OneToMany(() => DocumentEntity, (doc) => doc.user, { nullable: true, cascade: true })
  @Field(() => [DocumentEntity], { nullable: true })
  documents?: DocumentEntity[];

  @OneToMany(() => TokenEntity, (token) => token.user)
  // @Field(() => [TokenEntity], { nullable: true })
  tokens?: TokenEntity[];

  @Column({ nullable: true })
  @Field({ nullable: true })
  address1?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  address2?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  city?: string;

  @Column({ nullable: true })
  @Field(() => String, { nullable: true })
  zip?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  state?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  paymentDetail?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  notaryCommissionLicense?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  backgroundCheckReport?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  certifications?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  taxInformation?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  insurancePolicies?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  shippingAddress?: string;

  @Field(() => [UserReviewEntity], { nullable: true })
  @OneToMany(() => UserReviewEntity, (review) => review.user, { nullable: true })
  reviews: UserReviewEntity[];

  @Column({ default: false, name: 'is_verified' })
  @Field()
  isVerified: boolean;

  @ManyToMany(() => AppointmentEntity, (appointment) => appointment.signatories, { nullable: true })
  assignedSignatoryAppointment: AppointmentEntity[];

  @ManyToMany(() => TransactionEntity, (transaction) => transaction.assigners, { nullable: true })
  assignedTransactions: TransactionEntity[];

  @ManyToMany(() => ServiceTypeEntity, (serviceType) => serviceType.assigners, { nullable: true, cascade: true })
  @JoinTable({ name: 'notary_service_types' })
  notaryServiceTypes: ServiceTypeEntity[];

  @OneToMany(() => TransactionEntity, (transaction) => transaction.createdBy, { nullable: true })
  createdTransactions: TransactionEntity[];

  @Column({ type: 'jsonb', name: 'user_address', nullable: true })
  @Field(() => GraphQLJSONObject, { nullable: true })
  userAddress: IAddress;

  @Column({ type: 'jsonb', name: 'doc_shipping_address', nullable: true })
  @Field(() => GraphQLJSONObject, { nullable: true })
  docShippingAddress: IAddress;

  @Column({ type: 'jsonb', name: 'payment_address', nullable: true })
  @Field(() => GraphQLJSONObject, { nullable: true })
  paymentAddress: IAddress;

  @OneToMany(() => UserToGroupEntity, (userToGroup) => userToGroup.user)
  userToGroups: UserToGroupEntity[];

  transactionDistance: number;

  @Column({ type: 'jsonb', name: 'coordinate', nullable: true, default: null })
  @Field(() => GraphQLJSON, { nullable: true })
  coordinate: number[];

  @OneToMany(() => AppointmentEntity, (appointment) => appointment.notary)
  appointments: AppointmentEntity[];

  @OneToMany(() => AssignmentEntity, (assignment) => assignment.notary)
  assignments: AssignmentEntity[];

  @OneToMany(() => PriceSettingEntity, (price) => price.notary)
  priceSettings: PriceSettingEntity[];

  @Column({ name: 'company_id', nullable: true })
  @ManyToOne(() => CompanyEntity, (company) => company.users, { cascade: true })
  company?: string;

  @RelationId((user: UserEntity) => user.company)
  @Field(() => String, { nullable: true })
  companyId: string;

  @Column({
    type: 'enum',
    enum: UserConstant.CompanyRoleType,
    enumName: 'company_roles_enum',
    nullable: true,
    name: 'company_role',
  })
  @Field(() => UserConstant.CompanyRoleType, { nullable: true })
  companyRole: UserConstant.CompanyRoleType;

  @Column({
    type: 'enum',
    enum: UserConstant.StatusType,
    enumName: 'user_backup_status_enum',
    nullable: true,
    name: 'backup_status',
  })
  @Field(() => UserConstant.StatusType)
  backupStatus: UserConstant.StatusType;

  /* ============= Use in invoice ============== */
  @Field()
  total: number;

  @Field()
  paid: number;

  @Field()
  balance: number;

  @Field()
  appointmentCount: number;

  @OneToMany(() => InvoiceEntity, (invoice) => invoice.notary)
  invoices: InvoiceEntity[];

  /* =================== auth =================*/
  inviteUrl: string;

  /* =================== message ============= */
  @OneToMany(() => MessageEntity, (message) => message.from)
  sendMessages: MessageEntity[];

  @Column({
    type: 'jsonb',
    nullable: false,
    name: 'email_disable',
    default: {
      profile: false,
      transaction: false,
      appointment: false,
      assignment: false,
      invoice: false,
      payment: false,
      all: false,
    } as IEmailDisable,
  })
  @Field(() => GraphQLJSON, { nullable: false })
  emailDisable?: IEmailDisable;

  /* =================== location ============= */
  @OneToMany(() => UsersLocationsEntity, (usersLocations) => usersLocations.user)
  userToLocations: UsersLocationsEntity[];

  @Column({ name: 'main_location_id', nullable: true })
  @ManyToOne(() => LocationEntity, (location) => location.mainUsers)
  mainLocation?: string;

  @OneToMany(() => LoggerEntity, (log) => log.user)
  logs: LoggerEntity[];

  @OneToMany(() => ChatRelationEntity, (chatRelation) => chatRelation.user)
  chatRelations: ChatRelationEntity[];

  @Column({ name: 'able_scan_doc', default: false, nullable: false })
  @Field()
  ableScanDoc: boolean;

  @Field({ nullable: true })
  isAvailable: boolean; // check availability when find notary

  @Column({ nullable: true })
  @Field({ nullable: true })
  maximumDistance?: number;

  @Column({
    type: 'jsonb',
    nullable: true,
    default: {
      devices: {},
    } as INotificationSettings,
  })
  @Field(() => GraphQLJSON)
  notificationSettings: INotificationSettings;

  elsIndex: string;

  elsSuggestionField: string;

  elsExtraFields: { key: string; type: string }[];

  elsFullTextSearchField: string;

  static elsIndex = 'users';

  static elsSuggestionField = 'fullName';

  static elsFullTextSearchField = 'fullName'; // also need mapping for this field

  static elsExtraFields = [
    {
      key: 'fullName',
      type: 'text',
    },
    {
      key: 'email',
      type: 'keyword',
    },
    {
      key: 'role',
      type: 'keyword',
    },
    {
      key: 'status',
      type: 'keyword',
    },
    {
      key: 'companyRole',
      type: 'keyword',
    },
    {
      key: 'company',
      type: 'keyword',
    },
  ];
}
