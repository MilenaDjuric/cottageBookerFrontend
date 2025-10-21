import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const passwordPattern = /^(?=.{6,10}$)(?=[A-Za-z])(?=(?:.*[a-z]){3,})(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).*$/;

export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const v = control.value as string;
    if (!v) return { required: true };
    return passwordPattern.test(v) ? null : { passwordInvalid: true };
  };
}
