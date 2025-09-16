'use strict';
import Joi from 'joi';

export interface IAddress {
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip?: string;
  company: string;
  coordinate?: number[];
}

 
export const IAddressSchema = Joi.object({
  address1: Joi.string().min(1).required(),
  address2: Joi.string().allow('', null),
  city: Joi.string().min(1).required(),
  state: Joi.string().min(1).required(),
  zip: Joi.string().allow('', null),
  coordinate: Joi.array().items(Joi.number()).allow(null),
});
