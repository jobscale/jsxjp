import { afterEach, describe, expect, jest } from '@jest/globals';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import { Ingress } from '../app/index.js';

const ingress = new Ingress();

afterEach(() => {
  jest.restoreAllMocks();
});

const request = method => ({
  method,
  ensure: { url: new URL('https://example.com/index.html') },
});

const response = () => Object.assign(new EventEmitter(), {
  writeHead: jest.fn(),
  end: jest.fn(),
});

describe('Ingress.usePublic', () => {
  it('does not open a file stream for HEAD requests', async () => {
    const createReadStream = jest.spyOn(fs, 'createReadStream');
    const res = response();

    await expect(ingress.usePublic(request('HEAD'), res)).resolves.toBe(true);

    expect(res.writeHead).toHaveBeenCalledWith(200, expect.objectContaining({
      'Content-Length': expect.any(Number),
    }));
    expect(res.end).toHaveBeenCalled();
    expect(createReadStream).not.toHaveBeenCalled();
  });

  it('destroys the file stream when the response closes early', async () => {
    const stream = Object.assign(new EventEmitter(), {
      destroy: jest.fn(),
      pipe: jest.fn(),
    });
    jest.spyOn(fs, 'createReadStream').mockReturnValue(stream);
    const res = response();

    const result = ingress.usePublic(request('GET'), res);
    res.emit('close');

    await expect(result).resolves.toBe(true);
    expect(stream.destroy).toHaveBeenCalled();
  });
});
