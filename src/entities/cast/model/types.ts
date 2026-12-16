export interface CastMember {
  personId: number;
  personName: string;
  personImage: string | null;
  characterId: number;
  characterName: string;
  characterImage: string | null;
  isSelf: boolean;
  isVoice: boolean;
}
