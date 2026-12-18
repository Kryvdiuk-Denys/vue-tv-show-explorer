import { toTypedSchema } from '@vee-validate/zod';
import { useForm } from 'vee-validate';
import { computed, toValue, watch, type MaybeRefOrGetter } from 'vue';

import {
  ratingFormSchema,
  useRatingStore,
  type Rating,
  type RatingFormValues,
} from '@/entities/rating';
import { useAsyncAction } from '@/shared/lib/use-async-action';
import { useUnsavedChangesGuard } from '@/shared/lib/use-unsaved-changes-guard';

export interface UseRateShowFormOptions {
  onSaved?: (rating: Rating) => void;
  onRemoved?: () => void;
}

function toFormValues(rating: Rating | undefined): RatingFormValues {
  return rating ? { score: rating.score, comment: rating.comment } : { score: 0, comment: '' };
}

export function useRateShowForm(
  showId: MaybeRefOrGetter<number>,
  options: UseRateShowFormOptions = {},
) {
  const store = useRatingStore();
  const existing = computed(() => store.getByShowId(toValue(showId)));

  const loadRequest = useAsyncAction(() => store.load());
  const saveRequest = useAsyncAction((values: RatingFormValues) =>
    store.save({ showId: toValue(showId), score: values.score, comment: values.comment }),
  );
  const removeRequest = useAsyncAction(() => store.remove(toValue(showId)));

  const { errors, meta, defineField, handleSubmit, resetForm } = useForm({
    validationSchema: toTypedSchema(ratingFormSchema),
    initialValues: toFormValues(undefined),
  });
  const [scoreField] = defineField('score');
  const [commentField, commentAttrs] = defineField('comment');

  const score = computed<number>({
    get: () => scoreField.value ?? 0,
    set: (value) => {
      scoreField.value = value;
    },
  });
  const comment = computed<string>({
    get: () => commentField.value ?? '',
    set: (value) => {
      commentField.value = value;
    },
  });

  watch(existing, (rating) => resetForm({ values: toFormValues(rating) }), { immediate: true });

  const isDirty = computed(() => meta.value.dirty);

  watch(isDirty, (dirty) => {
    if (dirty) {
      saveRequest.reset();
      removeRequest.reset();
    }
  });

  useUnsavedChangesGuard(isDirty);

  const onSubmit = handleSubmit(async (values) => {
    await saveRequest.run(values);

    if (saveRequest.isSuccess.value && saveRequest.data.value) {
      options.onSaved?.(saveRequest.data.value);
    }
  });

  async function onRemove(): Promise<void> {
    await removeRequest.run();

    if (removeRequest.isSuccess.value) {
      options.onRemoved?.();
    }
  }

  void loadRequest.run();

  return {
    score,
    comment,
    commentAttrs,
    errors,
    isDirty,
    hasExisting: computed(() => existing.value !== undefined),
    isLoadingRatings: loadRequest.isPending,
    loadError: loadRequest.error,
    isSaving: saveRequest.isPending,
    saveError: saveRequest.error,
    saveSucceeded: saveRequest.isSuccess,
    isRemoving: removeRequest.isPending,
    removeError: removeRequest.error,
    removeSucceeded: removeRequest.isSuccess,
    isBusy: computed(() => saveRequest.isPending.value || removeRequest.isPending.value),
    onSubmit,
    onRemove,
    retryLoad: loadRequest.retry,
    retrySave: saveRequest.retry,
    retryRemove: removeRequest.retry,
  };
}
