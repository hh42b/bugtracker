import { sendBugToFreely } from './freelyIntegration'

// Mock global fetch
global.fetch = jest.fn()

describe('freelyIntegration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    global.fetch.mockClear()
    console.log = jest.fn()
    console.error = jest.fn()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('sendBugToFreely', () => {
    const mockBug = {
      id: 123,
      title: 'Test Bug',
      description: 'Test Description',
      severity: 'major',
      status: 'open',
      file_path: 'src/App.js, src/components/Header.js',
      steps_to_reproduce: 'Step 1\nStep 2',
      expected_behavior: 'Should work',
      actual_behavior: 'Does not work',
      environment_info: 'Error: Stack trace here',
      browser_info: 'Chrome 120',
      created_at: '2024-01-15T10:00:00Z',
      reporter: {
        full_name: 'John Doe',
        email: 'john@example.com'
      }
    }

    test('sends bug data to Freely webhook successfully', async () => {
      const mockResponse = {
        success: true,
        bug_report_id: 'report-123',
        message: 'Bug report created'
      }

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await sendBugToFreely(mockBug)

      expect(global.fetch).toHaveBeenCalledWith(
        'https://baikdpzqvfkvuxirysop.supabase.co/functions/v1/bug-tracker-webhook',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': 'btk_live_xK9mN3pQ7rL2vF8jH6bT4yG5wC1aZ0dS'
          },
          body: expect.any(String)
        }
      )

      expect(result).toEqual({
        success: true,
        bug_report_id: 'report-123',
        data: mockResponse
      })

      expect(console.log).toHaveBeenCalledWith('📤 Sending bug to Freely AI:', expect.any(Object))
      expect(console.log).toHaveBeenCalledWith('✅ Bug sent to Freely AI:', mockResponse)
    })

    test('correctly maps severity levels', async () => {
      const severityTests = [
        { input: 'critical', expected: 'critical' },
        { input: 'major', expected: 'high' },
        { input: 'minor', expected: 'medium' },
        { input: 'trivial', expected: 'low' },
        { input: 'unknown', expected: 'medium' }
      ]

      for (const test of severityTests) {
        global.fetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, bug_report_id: 'test-id' })
        })

        await sendBugToFreely({ ...mockBug, severity: test.input })

        const callArgs = global.fetch.mock.calls[global.fetch.mock.calls.length - 1]
        const payload = JSON.parse(callArgs[1].body)
        
        expect(payload.severity).toBe(test.expected)
      }
    })

    test('parses multiple file paths correctly', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, bug_report_id: 'test-id' })
      })

      const bugWithMultiplePaths = {
        ...mockBug,
        file_path: 'src/App.js, src/components/Header.js\nsrc/utils/helper.js'
      }

      await sendBugToFreely(bugWithMultiplePaths)

      const callArgs = global.fetch.mock.calls[0]
      const payload = JSON.parse(callArgs[1].body)
      
      expect(payload.affected_files).toEqual([
        'src/App.js',
        'src/components/Header.js',
        'src/utils/helper.js'
      ])
    })

    test('handles empty file_path', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, bug_report_id: 'test-id' })
      })

      const bugWithoutPath = { ...mockBug, file_path: '' }
      await sendBugToFreely(bugWithoutPath)

      const callArgs = global.fetch.mock.calls[0]
      const payload = JSON.parse(callArgs[1].body)
      
      expect(payload.affected_files).toEqual([])
    })

    test('handles missing reporter data', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, bug_report_id: 'test-id' })
      })

      const bugWithoutReporter = { ...mockBug, reporter: undefined }
      await sendBugToFreely(bugWithoutReporter)

      const callArgs = global.fetch.mock.calls[0]
      const payload = JSON.parse(callArgs[1].body)
      
      expect(payload.reporter_name).toBe('Unknown')
      expect(payload.reporter_email).toBe('')
    })

    test('includes all required fields in payload', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, bug_report_id: 'test-id' })
      })

      await sendBugToFreely(mockBug)

      const callArgs = global.fetch.mock.calls[0]
      const payload = JSON.parse(callArgs[1].body)
      
      expect(payload).toMatchObject({
        bug_id: '123',
        title: 'Test Bug',
        description: 'Test Description',
        severity: 'high',
        status: 'open',
        steps_to_reproduce: 'Step 1\nStep 2',
        expected_behavior: 'Should work',
        actual_behavior: 'Does not work',
        stack_trace: 'Error: Stack trace here',
        reporter_name: 'John Doe',
        reporter_email: 'john@example.com',
        reported_at: '2024-01-15T10:00:00Z',
        browser_info: 'Chrome 120'
      })
      expect(payload.affected_files).toEqual(['src/App.js', 'src/components/Header.js'])
    })

    test('handles webhook error response', async () => {
      const errorResponse = {
        success: false,
        message: 'Invalid API key'
      }

      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse
      })

      const result = await sendBugToFreely(mockBug)

      expect(result).toEqual({
        success: false,
        error: 'Invalid API key'
      })

      expect(console.error).toHaveBeenCalledWith('❌ Freely webhook error:', errorResponse)
    })

    test('handles network errors gracefully', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'))

      const result = await sendBugToFreely(mockBug)

      expect(result).toEqual({
        success: false,
        error: 'Network error'
      })

      expect(console.error).toHaveBeenCalledWith('❌ Error sending to Freely:', expect.any(Error))
    })

    test('handles fetch timeout', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Request timeout'))

      const result = await sendBugToFreely(mockBug)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Request timeout')
    })

    test('uses default values for optional fields', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, bug_report_id: 'test-id' })
      })

      const minimalBug = {
        id: 456,
        title: 'Minimal Bug',
        description: 'Description only',
        severity: 'minor'
      }

      await sendBugToFreely(minimalBug)

      const callArgs = global.fetch.mock.calls[0]
      const payload = JSON.parse(callArgs[1].body)
      
      expect(payload.status).toBe('open')
      expect(payload.affected_files).toEqual([])
      expect(payload.steps_to_reproduce).toBe('')
      expect(payload.expected_behavior).toBe('')
      expect(payload.actual_behavior).toBe('')
      expect(payload.stack_trace).toBe('')
      expect(payload.browser_info).toBe('')
    })
  })
})