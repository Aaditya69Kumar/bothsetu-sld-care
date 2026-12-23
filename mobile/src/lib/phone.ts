export interface CountryCodeOption {
  code: string;
  country: string;
  flag: string;
  digitsLength: number;
  placeholder: string;
}

export const COUNTRY_CODE_OPTIONS: CountryCodeOption[] = [
  {
    code: '+91',
    country: 'India',
    flag: '🇮🇳',
    digitsLength: 10,
    placeholder: '98765 43210',
  },
];

export const DEFAULT_COUNTRY: CountryCodeOption = COUNTRY_CODE_OPTIONS[0];

/**
 * Strips non-digits and handles pasted full numbers (e.g. +919876543210 or 09876543210).
 */
export function sanitizeLocalPhoneInput(
  raw: string,
  country: CountryCodeOption = DEFAULT_COUNTRY
): string {
  let digits = (raw || '').replace(/\D/g, '');
  const dialDigits = country.code.replace(/\D/g, '');

  if (dialDigits && digits.length === country.digitsLength + dialDigits.length && digits.startsWith(dialDigits)) {
    digits = digits.slice(dialDigits.length);
  } else if (digits.length === country.digitsLength + 1 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  return digits.slice(0, country.digitsLength);
}

/**
 * Validates the local phone digits and builds E.164 format (+91XXXXXXXXXX).
 */
export function buildFullPhoneNumber(
  rawLocal: string,
  country: CountryCodeOption = DEFAULT_COUNTRY
): { e164: string; localDigits: string; error: string | null } {
  const localDigits = sanitizeLocalPhoneInput(rawLocal, country);
  if (localDigits.length !== country.digitsLength) {
    return {
      e164: '',
      localDigits,
      error: `Please enter a valid ${country.digitsLength}-digit ${country.country} mobile number (${country.code}).`,
    };
  }
  return {
    e164: `${country.code}${localDigits}`,
    localDigits,
    error: null,
  };
}
