import { describe, expect, it } from 'vitest'
import { DataverseHttpError } from '../../src/http/DataverseHttpError.js'

describe('DataverseHttpError', () => {
  it('builds a readable message', () => {
    const error = new DataverseHttpError({
      status: 404,
      statusText: 'Not Found',
      method: 'GET',
      url: 'https://org.api.crm4.dynamics.com/api/data/v9.2/accounts',
      bodyText: ''
    })

    expect(error.message).toContain('404 Not Found')
    expect(error.message).toContain('GET')
    expect(error.message).toContain('accounts')
  })

  it('includes Dataverse error message from body', () => {
    const error = new DataverseHttpError({
      status: 400,
      statusText: 'Bad Request',
      method: 'POST',
      url: 'https://org.api.crm4.dynamics.com/api/data/v9.2/accounts',
      bodyText: '{"error":{"code":"0x80040265","message":"Invalid entity"}}',
      parsedBody: {
        error: { code: '0x80040265', message: 'Invalid entity' }
      }
    })

    expect(error.message).toContain('Invalid entity')
    expect(error.parsedBody?.error?.code).toBe('0x80040265')
  })

  it('does not include access tokens in message', () => {
    const fakeToken = 'eyJhbGciOiJSUzI1NiJ9.payload.signature'
    const error = new DataverseHttpError({
      status: 401,
      statusText: 'Unauthorized',
      method: 'GET',
      url: 'https://org.api.crm4.dynamics.com/api/data/v9.2/WhoAmI',
      bodyText: `{"token":"${fakeToken}"}`
    })

    expect(error.message).not.toContain(fakeToken)
  })

  it('does not include Authorization header in message', () => {
    const error = new DataverseHttpError({
      status: 401,
      statusText: 'Unauthorized',
      method: 'GET',
      url: 'https://org.api.crm4.dynamics.com/api/data/v9.2/WhoAmI',
      bodyText: ''
    })

    expect(error.message).not.toContain('Authorization')
    expect(error.message).not.toContain('Bearer')
  })

  it('has correct name', () => {
    const error = new DataverseHttpError({
      status: 500,
      statusText: 'Internal Server Error',
      method: 'DELETE',
      url: 'https://example.com',
      bodyText: ''
    })
    expect(error.name).toBe('DataverseHttpError')
    expect(error).toBeInstanceOf(Error)
  })
})
