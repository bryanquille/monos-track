export const financialDataKeys = {
  all: ['financial-data'] as const,
  user: (userId: string) => [...financialDataKeys.all, userId] as const,
  dashboard: (userId: string) => [...financialDataKeys.user(userId), 'dashboard'] as const,
  movements: (userId: string) => [...financialDataKeys.user(userId), 'movements'] as const,
}
