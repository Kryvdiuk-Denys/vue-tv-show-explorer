import type { SearchShowDto, ShowDto } from './showDto';
import type { Show } from '../model/show';

export function mapShowDto(dto: ShowDto): Show {
  return {
    id: dto.id,
    name: dto.name,
    summary: dto.summary ?? null,
    genres: dto.genres ?? [],
    rating: dto.rating?.average ?? null,
    image: dto.image?.original ?? null,
    premiered: dto.premiered ?? null,
    status: dto.status ?? null,
  };
}

export function mapSearchShowDto(dto: SearchShowDto): Show {
  return mapShowDto(dto.show);
}
