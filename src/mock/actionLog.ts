export type ActionLogItem = {
  id: string
  time: string
  page: string
  title: string
  operator: string
}

export function appendActionLog(
  list: ActionLogItem[],
  item: Omit<ActionLogItem, 'id'>,
  max = 50,
): ActionLogItem[] {
  const next = [{ ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }, ...list]
  return next.slice(0, max)
}
