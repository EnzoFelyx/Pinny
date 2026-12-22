import { dependencies } from '../../../../package.json';
import { OPEN_SOURCE_LICENSES } from './openSourceLicenses';

const listedNames = OPEN_SOURCE_LICENSES.map((item) => item.name);

describe('OPEN_SOURCE_LICENSES', () => {
  test('lists every dependency of package.json', () => {
    const missing = Object.keys(dependencies).filter((name) => !listedNames.includes(name));

    expect(missing).toEqual([]);
  });

  test('has no library that is not a dependency', () => {
    const extra = listedNames.filter((name) => !(name in dependencies));

    expect(extra).toEqual([]);
  });

  test('has no repeated names', () => {
    expect(new Set(listedNames).size).toBe(listedNames.length);
  });

  test('gives every library a license', () => {
    const withoutLicense = OPEN_SOURCE_LICENSES.filter((item) => item.license.trim() === '');

    expect(withoutLicense).toEqual([]);
  });
});
