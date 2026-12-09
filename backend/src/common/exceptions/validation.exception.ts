import { BadRequestException } from "@nestjs/common";
import type { ValidationError } from "class-validator";

export function createValidationException(errors: ValidationError[]) {
  return new BadRequestException(
    errors.map(({ property, constraints }) => ({
      property,
      message: constraints ? Object.values(constraints)[0] : "Invalid value",
    })),
  );
}
