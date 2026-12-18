import { describe, expect, it } from 'vitest';
import { createPlaceholderCar } from '../../src/scene';

describe('createPlaceholderCar', () => {
  it('builds a named car with a body and a cabin', () => {
    const car = createPlaceholderCar();
    expect(car.name).toBe('player-car');
    expect(car.children).toHaveLength(2);
  });
});
