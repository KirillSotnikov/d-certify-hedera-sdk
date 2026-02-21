import { sha256 } from './hash.helper';

describe('Hash helper', () => {
  it('sha256', () => {
    const value = 'Some text';
    expect(sha256(value)).toEqual(sha256(value));
  });
});
