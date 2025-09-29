import { supabase, TABLES, USER_ROLES, BUG_STATUS, BUG_PRIORITY, BUG_SEVERITY, TEST_STATUS, TEST_EXECUTION_STATUS, TEST_RUN_STATUS } from './supabase'

describe('Supabase Configuration', () => {
  test('supabase client is created', () => {
    expect(supabase).toBeDefined()
    expect(supabase.auth).toBeDefined()
    expect(supabase.from).toBeInstanceOf(Function)
  })

  test('TABLES constants are defined correctly', () => {
    expect(TABLES.USERS).toBe('users')
    expect(TABLES.PROJECTS).toBe('projects')
    expect(TABLES.BUGS).toBe('bugs')
    expect(TABLES.COMMENTS).toBe('comments')
    expect(TABLES.ATTACHMENTS).toBe('attachments')
    expect(TABLES.BUG_HISTORY).toBe('bug_history')
    expect(TABLES.TEST_CASES).toBe('test_cases')
    expect(TABLES.TEST_RUNS).toBe('test_runs')
    expect(TABLES.TEST_EXECUTIONS).toBe('test_executions')
    expect(TABLES.TEST_CASE_BUGS).toBe('test_case_bugs')
  })

  test('USER_ROLES constants are defined correctly', () => {
    expect(USER_ROLES.ADMIN).toBe('admin')
    expect(USER_ROLES.TRACKER).toBe('tracker')
  })

  test('BUG_STATUS constants are defined correctly', () => {
    expect(BUG_STATUS.OPEN).toBe('open')
    expect(BUG_STATUS.IN_PROGRESS).toBe('in_progress')
    expect(BUG_STATUS.RESOLVED).toBe('resolved')
    expect(BUG_STATUS.CLOSED).toBe('closed')
    expect(BUG_STATUS.REOPENED).toBe('reopened')
  })

  test('BUG_PRIORITY constants are defined correctly', () => {
    expect(BUG_PRIORITY.LOW).toBe('low')
    expect(BUG_PRIORITY.MEDIUM).toBe('medium')
    expect(BUG_PRIORITY.HIGH).toBe('high')
    expect(BUG_PRIORITY.CRITICAL).toBe('critical')
  })

  test('BUG_SEVERITY constants are defined correctly', () => {
    expect(BUG_SEVERITY.MINOR).toBe('minor')
    expect(BUG_SEVERITY.MAJOR).toBe('major')
    expect(BUG_SEVERITY.CRITICAL).toBe('critical')
    expect(BUG_SEVERITY.BLOCKER).toBe('blocker')
  })

  test('TEST_STATUS constants are defined correctly', () => {
    expect(TEST_STATUS.DRAFT).toBe('draft')
    expect(TEST_STATUS.ACTIVE).toBe('active')
    expect(TEST_STATUS.DEPRECATED).toBe('deprecated')
  })

  test('TEST_EXECUTION_STATUS constants are defined correctly', () => {
    expect(TEST_EXECUTION_STATUS.NOT_RUN).toBe('not_run')
    expect(TEST_EXECUTION_STATUS.PASSED).toBe('passed')
    expect(TEST_EXECUTION_STATUS.FAILED).toBe('failed')
    expect(TEST_EXECUTION_STATUS.BLOCKED).toBe('blocked')
    expect(TEST_EXECUTION_STATUS.SKIPPED).toBe('skipped')
  })

  test('TEST_RUN_STATUS constants are defined correctly', () => {
    expect(TEST_RUN_STATUS.PLANNED).toBe('planned')
    expect(TEST_RUN_STATUS.IN_PROGRESS).toBe('in_progress')
    expect(TEST_RUN_STATUS.COMPLETED).toBe('completed')
    expect(TEST_RUN_STATUS.CANCELLED).toBe('cancelled')
  })
})