import type { ValidationArguments, ValidationOptions } from 'class-validator';
import { registerDecorator } from 'class-validator';
import { getRepository } from 'typeorm';

export function UniqueTypeByProperty<E>(property: string, validationOptions?: ValidationOptions) {
  return function (entity: E, propertyName: string): void {
    registerDecorator({
      propertyName,
      async: true,
      name: 'UniqueTypeByProperty',
      target: (entity as any).constructor,
      constraints: [property],
      options: { message: `Type must be unique by ${property} property`, ...validationOptions },
      validator: {
        async validate(value: unknown, args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints;
          const e = args.object as Record<string, any>;
          const isDuplicate = await getRepository<E>(args.targetName).count({
            where: { type: value, [relatedPropertyName]: e[relatedPropertyName] },
          });

          return !isDuplicate;
        },
      },
    });
  };
}
