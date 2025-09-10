/* eslint-disable default-case */
import type {ZodTypeAny} from "zod/lib/types";

import dayjs from "dayjs";
import {z as zod} from 'zod';
import {isValidPhoneNumber} from 'react-phone-number-input/input';

import {FormElementTypes} from "./types/FormElementTypes";

import type FormElement from "./types/FormElement";

const useFormSchema = (elements: FormElement[]) => {
  const shapeObj: { [key: string]: ZodTypeAny } = {};

  elements.forEach((element) => {
    // shapeObj[element.name] = zod.string().min(1, { message: `${element.label} is required!` });

    // if (element.required) {
    //   shapeObj[element.name] = zod.string().min(1, { message: `${element.label} is required!` });
    // }

    if (element.fieldValidator) {
      shapeObj[element.name] = element.fieldValidator(zod);
      return;
    }

    switch (element.type) {
      case FormElementTypes.FLD_TYPE_TEXT:
      case FormElementTypes.FLD_TYPE_CK_EDITOR:
      case FormElementTypes.FLD_TYPE_TEXTAREA:
      case FormElementTypes.FLD_TYPE_AVATAR:
      case FormElementTypes.FLD_TYPE_PASSWORD: {
        if (element.required) {
          shapeObj[element.name] = zod
            .string({message: `${element.label} is required!`})
            .min(1, {message: `${element.label} is required!`});
        } else {
          shapeObj[element.name] = zod.string().nullish();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_SLUG: {
        if (element.required) {
          shapeObj[element.name] = zod
            .string({message: `${element.label} is required!`})
            .min(1, {message: `${element.label} is required!`})
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {message: `Invalid ${element.label} format`});
        } else {
          shapeObj[element.name] = zod
            .string()
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {message: `Invalid ${element.label} format`})
            .nullish();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_EMAIL: {
        if (element.required) {
          shapeObj[element.name] = zod
            .string({message: `${element.label} is required!`})
            .email({message: `${element.label} must be a valid email address!`})
            .min(1, {message: `${element.label} is required!`});
        } else {
          shapeObj[element.name] = zod
            .string()
            .email({message: `${element.label} must be a valid email address!`})
            .nullish();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_NUMBER: {
        if(element.validator === "pinCodeValidator") {
          shapeObj[element.name] = zod
            .number()
            .refine((data) => !isNaN(data), {
              message: `${element.label} must be a valid number!`
            })
            .refine((data) => {
              const numStr = data.toString();
              return numStr.length === 6;
            }, {
              message: `${element.label} must be exactly 6 digits!`
            });
          break;
        } else if (element.required) {
          shapeObj[element.name] = zod
            .number({message: `${element.label} is required!`})
            .refine((data) => !isNaN(data), {message: `${element.label} is required!`});
        } else {
          shapeObj[element.name] = zod.number().nullish();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_PHONE: {
        if (element.required) {
          shapeObj[element.name] = zod
            .string()
            .min(1, {message: `${element.label} is required!`})
            .refine((data) => isValidPhoneNumber(data), {
              message: `${element.label} is invalid!`,
            });
        } else {
          shapeObj[element.name] = zod
            .string()
            .refine((data) => isValidPhoneNumber(data), {
              message: `${element.label} is invalid!`,
            })
            .nullish();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_OPTION: {
        if (element.required) {
          shapeObj[element.name] = zod
            .any()
            .refine(value => value !== undefined, {message: `${element.label} is required!`});
        } else {
          shapeObj[element.name] = zod.any().nullable();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_OPTION_MULTI: {
        if (element.required) {
          shapeObj[element.name] = zod
            .array(zod.enum(
              element.options
                // .filter(each => !each.disabled)
                .filter(each => !each.isDivider)
                .map((option) => option.value)
            ))
            .min(1, {message: `${element.label} is required!`});
        } else {
          shapeObj[element.name] = zod
            .array(zod.enum(
              element.options
                // .filter(each => !each.disabled)
                .filter(each => !each.isDivider)
                .map((option) => option.value)
            )).nullable();
        }
        break;
      }

      case FormElementTypes.FLD_TYPE_SWITCH:
      case FormElementTypes.FLD_TYPE_CHECK_BOX: {
        if (element.required) {
          shapeObj[element.name] = zod.coerce.boolean().refine((bool) => bool === true, {
            message: 'Required!'
          })
        } else {
          shapeObj[element.name] = zod.coerce.boolean().nullable();
        }
        break;
      }
      case FormElementTypes.FLD_TYPE_FILE: {
        if (element.required) {
          shapeObj[element.name] = zod.custom<File | string | null>().transform((data, ctx) => {
            const hasFile = data instanceof File || (typeof data === 'string' && !!data.length);

            if (!hasFile) {
              ctx.addIssue({
                code: zod.ZodIssueCode.custom,
                message: `${element.label} is required!`,
              });
              return null;
            }

            return data;
          })
        } else {
          shapeObj[element.name] = zod.custom<File | string | null>().transform((data, ctx) => {
            const hasFile = data instanceof File || (typeof data === 'string' && !!data.length) || data === null || data === '' || data === undefined;

            if (!hasFile) {
              ctx.addIssue({
                code: zod.ZodIssueCode.custom,
                message: `${element.label} is invalid!`,
              });
              return null;
            }

            return data;
          })
        }
        break;
      }
      case FormElementTypes.FLD_TYPE_FILE_MULTI: {
        if (element.required) {
          shapeObj[element.name] = zod.array(zod.custom<File | string>()).transform((data, ctx) => {
            const minFiles = element?.minFiles ?? 2;

            if (!data.length) {
              ctx.addIssue({
                code: zod.ZodIssueCode.custom,
                message: `${element.label} is required!`,
              });
            } else if (data.length < minFiles) {
              ctx.addIssue({
                code: zod.ZodIssueCode.custom,
                message: `Must have at least ${minFiles} items!`,
              });
            }

            return data;
          })
        }
      }
      case FormElementTypes.FLD_TYPE_DATE_TIME :
      case FormElementTypes.FLD_TYPE_TIME :
      case FormElementTypes.FLD_TYPE_DATE: {
        if (element.required) {
          shapeObj[element.name] = zod.coerce
            .date()
            .nullable()
            .transform((dateString, ctx) => {
              // console.log(':::  eee', element, dateString);
              // if (!element.required) {
              //   if (dateString === null || dateString === undefined) {
              //     return dateString;
              //   }
              // }

              const date = dayjs(dateString).format();

              const stringToDate = zod.string().pipe(zod.coerce.date());

              if (!dateString) {
                ctx.addIssue({
                  code: zod.ZodIssueCode.custom,
                  message: `${element.label} is required!`,
                });
                return null;
              }

              if (!stringToDate.safeParse(date).success) {
                ctx.addIssue({
                  code: zod.ZodIssueCode.invalid_date,
                  message: 'Invalid Date!!',
                });
              }

              return date;
            })
            .pipe(zod.union([zod.number(), zod.string(), zod.date(), zod.null()]));
        } else {
          shapeObj[element.name] = zod.coerce
            .date()
            .nullable()
            .transform((dateString, ctx) => {
              // console.log(':::  eee', element, dateString);
              // if (!element.required) {
              //   if (dateString === null || dateString === undefined) {
              //     return dateString;
              //   }
              // }

              const date = dayjs(dateString).format();

              const stringToDate = zod.string().pipe(zod.coerce.date());

              // console.log('::: date', date, dateString);

              if (!dateString) {
                return dateString;
              }

              // console.log('::: date 11', stringToDate.safeParse(date).success);

              if (!stringToDate.safeParse(date).success) {
                ctx.addIssue({
                  code: zod.ZodIssueCode.invalid_date,
                  message: 'Invalid Date!!',
                });
              }

              return date;
            })
            .pipe(zod.union([zod.number(), zod.string(), zod.date(), zod.null()]));
        }

        break;
      }
    }
  });

  return zod
    .object(shapeObj);
}

export default useFormSchema;
