export interface AsyncHookResponse<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}
