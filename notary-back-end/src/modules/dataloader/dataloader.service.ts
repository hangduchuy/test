import AppointmentService from '@modules/appointment/appointment.service';
import AssignmentService from '@modules/assignment/assignment.service';
import ContactService from '@modules/contact/contact.service';
import DocumentService from '@modules/document/document.service';
import FileService from '@modules/file/file.service';
import InvoiceService from '@modules/invoice/invoice.service';
import LocationService from '@modules/location/location.service';
import NegotiationService from '@modules/negotiation/negotiation.service';
import PriceService from '@modules/price/price.service';
import TransactionService from '@modules/transaction/transaction.service';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import { UserService } from '@modules/user/user.service';
import { UserRatingService } from '@modules/userRating/userRating.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class DataLoaderService {
  constructor(
    private readonly _userService: UserService,
    private readonly _appointmentService: AppointmentService,
    private readonly _fileService: FileService,
    private readonly _priceService: PriceService,
    private readonly _transactionTypeService: TransactionTypeService,
    private readonly _transactionService: TransactionService,
    private readonly _locationService: LocationService,
    private readonly _contactService: ContactService,
    private readonly _invoiceService: InvoiceService,
    private readonly _documentService: DocumentService,
    private readonly _userRatingService: UserRatingService,
    private readonly _assignmentService: AssignmentService,
    private readonly _negotiationService: NegotiationService,
  ) {}

  getLoaders() {
    const user = this._userService.createLoader();
    const appointment = this._appointmentService.createLoader();
    const file = this._fileService.createLoader();
    const price = this._priceService.createLoader();
    const transactionType = this._transactionTypeService.createLoader();
    const transaction = this._transactionService.createLoader();
    const location = this._locationService.createLoader();
    const contact = this._contactService.createLoader();
    const invoice = this._invoiceService.createLoader();
    const document = this._documentService.createLoader();
    const userRating = this._userRatingService.createLoader();
    const assignment = this._assignmentService.createLoader();
    const negotiation = this._negotiationService.createLoader();

    return {
      user,
      appointment,
      file,
      price,
      transactionType,
      location,
      contact,
      invoice,
      document,
      transaction,
      userRating,
      assignment,
      negotiation,
    };
  }
}
