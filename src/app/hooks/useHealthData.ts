import { useQuery } from '@tanstack/react-query';
import { initHealthPermissions } from '../../healthkit/permissions';
import {
  getFitness,
  getFitnessInRange,
  getSteps,
  getStepsInRange,
} from '../../healthkit/services';

type HealthDataOptions = {
  startDate?: Date | string;
  endDate?: Date | string;
};

const fetchHealthData = async ({ startDate, endDate }: HealthDataOptions = {}) => {
  await initHealthPermissions();

  if (startDate) {
    const [steps, fitness] = await Promise.all([
      getStepsInRange(startDate, endDate),
      getFitnessInRange(startDate, endDate),
    ]);

    return {
      steps,
      weeklySteps: 0,
      fitness,
      weeklyFitness: 0,
    };
  }

  const [
    steps, weeklySteps,
    fitness, weeklyFitness
  ] = await Promise.all([
    getSteps(false), getSteps(true),
    getFitness(false), getFitness(true),
  ]);

  return {
    steps, weeklySteps,
    fitness, weeklyFitness,
  };
};

export function useHealthData(options: HealthDataOptions = {}) {
  const { startDate, endDate } = options;

  const { data, isLoading } = useQuery({
    queryKey: ['healthData', startDate ?? null, endDate ?? null],
    queryFn: () => fetchHealthData({ startDate, endDate }),
    refetchInterval: 30000,
  });

  return {
    steps: data?.steps || 0,
    weeklySteps: data?.weeklySteps || 0,
    fitness: data?.fitness || 0,
    weeklyFitness: data?.weeklyFitness || 0,
    loading: isLoading,
  };
}

export default useHealthData;