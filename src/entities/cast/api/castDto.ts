interface ImageDto {
  medium?: string | null;
  original?: string | null;
}

interface PersonDto {
  id: number;
  name: string;
  image: ImageDto | null;
}

interface CharacterDto {
  id: number;
  name: string;
  image: ImageDto | null;
}

export interface CastCreditDto {
  person: PersonDto;
  character: CharacterDto;
  self: boolean;
  voice: boolean;
}
