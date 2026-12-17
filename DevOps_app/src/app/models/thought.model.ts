export interface ThoughtItem {
  id: number;
  username: string;
  content: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export interface CreateThoughtPayload {
  username: string;
  content?: string | null;
  image?: File | null;
}

export interface UserIdentity {
  username: string;
  displayName: string;
}
