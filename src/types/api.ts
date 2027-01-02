export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T> {
  data: T;
  error?: never;
}

export interface ApiFailure {
  data?: never;
  error: ApiError;
}

export type ApiResult<T> = ApiResponse<T> | ApiFailure;
