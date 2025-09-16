import type { ISocialMediaUrl } from '@interfaces/ISocialMedia';
import fs from 'fs';
import path from 'path';

import { URLConstant } from '../../common/constants';

const { AUTH, REVIEW, APPOINTMENT, TRANSACTION, PAYMENT, INVOICE, USER, CONTACT } = URLConstant;

// Get template
const getTemplate = (templateName: string) => {
  const pathString = path.resolve(__dirname, `${templateName}.html`);

  return fs.readFileSync(pathString, 'utf8');
};

// default template
const defaultTemplate = getTemplate('default-template');

// other template
const inviteTemplate = getTemplate('invite-user');
const resetTemplate = getTemplate('reset-password');

const userReviewReviewingTemplate = getTemplate('userReview/reviewing');
const userReviewApprovedTemplate = getTemplate('userReview/approved');
const userReviewRejectedTemplate = getTemplate('userReview/rejected');
const userReviewChangeRequestedTemplate = getTemplate('userReview/change-requested');

const transactionCreateTemplate = getTemplate('transaction/new-transaction');
const transactionCancelledTemplate = getTemplate('transaction/transaction-cancelled');
const transactionPaidTemplate = getTemplate('transaction/transaction-paid');

const appointmentInviteTemplate = getTemplate('appointment/invite-notary');
const appointmentApproveTemplate = getTemplate('appointment/notary-approve');
const appointmentRejectTemplate = getTemplate('appointment/notary-reject');
const appointmentCreateTemplate = getTemplate('appointment/new-appointment');
const appointmentCancelledTemplate = getTemplate('appointment/appointment-cancelled');

const paymentCreateTemplate = getTemplate('payment/new-payment');

const invoiceCreateTemplate = getTemplate('invoice/new-invoice');

const enableUserTemplate = getTemplate('user/enable-user');
const disableUserTemplate = getTemplate('user/disable-user');

const contactEmail = getTemplate('blog/contact-email');

export default (awsStorage: string, socialMediaUrl: ISocialMediaUrl) => {
  // Apply template
  const applyDefaultTemplate = (content: string) => {
    let newTemplate = defaultTemplate.replace('[MAIN_CONTENT]', content);
    newTemplate = newTemplate.replace('[LOGO]', `${awsStorage}/logo.png`);

    newTemplate = newTemplate.replace('[FACEBOOK-ICON]', `${awsStorage}/facebook.png`);
    newTemplate = newTemplate.replace('[SM_FACEBOOK]', socialMediaUrl.FACEBOOK);

    newTemplate = newTemplate.replace('[TWITTER-ICON]', `${awsStorage}/twitter.png`);
    newTemplate = newTemplate.replace('[SM_TWITTER]', socialMediaUrl.TWITTER);

    newTemplate = newTemplate.replace('[LINKEDIN-ICON]', `${awsStorage}/linkedin.png`);
    newTemplate = newTemplate.replace('[SM_LINKEDIN]', socialMediaUrl.LINKEDIN);

    newTemplate = newTemplate.replace('[GOOGLE-ICON]', `${awsStorage}/google.png`);
    newTemplate = newTemplate.replace('[SM_GOOGLE]', socialMediaUrl.GOOGLE);

    return newTemplate;
  };

  return {
    [AUTH.SIGNUP]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(inviteTemplate),
    },
    [AUTH.RESET]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(resetTemplate),
    },
    [REVIEW.OPEN]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(userReviewReviewingTemplate),
    },
    [REVIEW.APPROVED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(userReviewApprovedTemplate),
    },
    [REVIEW.REJECTED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(userReviewRejectedTemplate),
    },
    [REVIEW.CHANGE_REQUESTED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(userReviewChangeRequestedTemplate),
    },
    [TRANSACTION.CREATE]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(transactionCreateTemplate),
    },
    [TRANSACTION.CANCELLED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(transactionCancelledTemplate),
    },
    [TRANSACTION.PAID]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(transactionPaidTemplate),
    },
    [APPOINTMENT.ASSIGN]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(appointmentInviteTemplate),
    },
    [APPOINTMENT.APPROVED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(appointmentApproveTemplate),
    },
    [APPOINTMENT.REJECT]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(appointmentRejectTemplate),
    },
    [APPOINTMENT.CREATE]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(appointmentCreateTemplate),
    },
    [APPOINTMENT.CANCELLED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(appointmentCancelledTemplate),
    },
    [PAYMENT.CREATED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(paymentCreateTemplate),
    },
    [INVOICE.CREATED]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(invoiceCreateTemplate),
    },
    [USER.ENABLE]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(enableUserTemplate),
    },
    [USER.DISABLE]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(disableUserTemplate),
    },
    [CONTACT.SEND_CONTACT_EMAIL]: {
      subject: 'NotarizeMe App Notification',
      html: applyDefaultTemplate(contactEmail),
    },
  };
};
