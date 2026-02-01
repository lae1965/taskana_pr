import {
  isTimeZone,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';

export const IsTimeZone =
  (validationOptions?: ValidationOptions) =>
  // eslint-disable-next-line @typescript-eslint/no-wrapper-object-types
  (object: Object, propertyName: string) => {
    registerDecorator({
      name: 'IsAdvancedTimeZone',
      target: object.constructor,
      propertyName,
      constraints: [],
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (isTimeZone(value)) return true;
          return (
            typeof value === 'string' &&
            /^(UTC)?[+-]\d{1,2}(:?\d{1,2})?$/.test(value)
          );
        },
      },
    });
  };
