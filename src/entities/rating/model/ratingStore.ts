import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { ratingRepository, type RatingRepository } from '../api/ratingRepository';
import type { Rating, RatingInput } from './types';

/** Factory function for creating a rating store, allowing for dependency injection in tests. */
export function defineRatingStore(repository: RatingRepository) {
  return defineStore('rating', () => {
    const ratings = ref<Rating[]>([]);
    const isLoaded = ref(false);
    let loading: Promise<void> | null = null;

    const count = computed(() => ratings.value.length);
    const averageScore = computed(() => {
      if (ratings.value.length === 0) {
        return null;
      }

      const total = ratings.value.reduce((sum, rating) => sum + rating.score, 0);

      return Math.round((total / ratings.value.length) * 10) / 10;
    });

    function getByShowId(showId: number): Rating | undefined {
      return ratings.value.find((rating) => rating.showId === showId);
    }

    /** Loads ratings once; parallel calls share one request. */
    function load(force = false): Promise<void> {
      if (isLoaded.value && !force) {
        return Promise.resolve();
      }

      loading ??= repository
        .getAll()
        .then((items) => {
          ratings.value = items;
          isLoaded.value = true;
        })
        .finally(() => {
          loading = null;
        });

      return loading;
    }

    async function save(input: RatingInput): Promise<Rating> {
      const saved = await repository.save(input);
      const exists = ratings.value.some((rating) => rating.showId === saved.showId);

      ratings.value = exists
        ? ratings.value.map((rating) => (rating.showId === saved.showId ? saved : rating))
        : [...ratings.value, saved];

      return saved;
    }

    async function remove(showId: number): Promise<void> {
      await repository.remove(showId);
      ratings.value = ratings.value.filter((rating) => rating.showId !== showId);
    }

    return { ratings, isLoaded, count, averageScore, getByShowId, load, save, remove };
  });
}

export const useRatingStore = defineRatingStore(ratingRepository);
