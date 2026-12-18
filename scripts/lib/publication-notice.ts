/**
 * The email about a change that was not published (RF-75, ADR 0068): whom it goes to and
 * what it says. Its readers edit the archive and are not programmers.
 */

export interface Notice {
  readonly subject: string;
  readonly text: string;
}

export interface FailedPublication {
  /** What was saved, as its commit message says. */
  readonly change: string;
  /** The CI run that failed. */
  readonly runUrl: string;
  readonly siteUrl: string;
}

/**
 * The addresses in the MAIL_RECIPIENTS secret: one per line, or separated by commas,
 * semicolons or spaces. Errors never show an address: the CI log is public.
 */
export function recipientsIn(setting: string): string[] {
  const addresses = setting.split(/[\s,;]+/).filter((address) => address !== '');
  if (addresses.length === 0) {
    throw new Error('MAIL_RECIPIENTS is empty: nobody to send the email to');
  }
  addresses.forEach((address, index) => {
    if (!/^[^@<>]+@[^@<>]+\.[^@<>]+$/.test(address)) {
      throw new Error(`MAIL_RECIPIENTS: address ${index + 1} is not an email address`);
    }
  });
  return addresses;
}

export function failureNotice({ change, runUrl, siteUrl }: FailedPublication): Notice {
  return {
    subject: 'Un cambio del archivo no se publicó',
    text: [
      `Este cambio guardado en el panel no se publicó: ${change.split('\n', 1).join('')}`,
      'El cambio está guardado y el sitio sigue en línea con la versión anterior. Mientras no ' +
        'se arregle, tampoco se publicarán los cambios que se guarden después.',
      'Avísale a Sebastián para que lo arregle.',
      `Para ver si ya se publicó: ${new URL('/admin/pendientes/', siteUrl).href}`,
      `Detalle técnico, para Sebastián: ${runUrl}`,
    ].join('\n\n'),
  };
}

export function testNotice(): Notice {
  return {
    subject: 'Prueba: avisos del archivo',
    text:
      'Esta es una prueba de los avisos del Archivo Marcelo de Urioste. No hay ningún ' +
      'problema.\n\nSi un cambio guardado en el panel no se publica, el aviso llegará a esta ' +
      'dirección.',
  };
}
