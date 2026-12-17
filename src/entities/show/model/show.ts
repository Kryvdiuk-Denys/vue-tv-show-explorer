export interface Show {
  id: number;
  name: string;
  summary: string | null;
  genres: string[];
  rating: number | null;
  image: string | null;
  premiered: string | null;
  status: string | null;
}

export interface ShowDto {
  id: number;
  name: string;
  summary: string | null;
  genres: string[];
  rating: {
    average: number | null;
  };
  image: {
    medium: string;
    original: string;
  } | null;
  premiered: string | null;
  status: string | null;
}

export interface SearchShowDto {
  show: ShowDto;
}

export function mapShowDto(dto: ShowDto): Show {
  return {
    id: dto.id,
    name: dto.name,
    summary: dto.summary,
    genres: dto.genres,
    rating: dto.rating.average,
    image: dto.image?.medium ?? null,
    premiered: dto.premiered,
    status: dto.status,
  };
}

export function mapSearchShowDto(dto: SearchShowDto): Show {
  return mapShowDto(dto.show);
}
