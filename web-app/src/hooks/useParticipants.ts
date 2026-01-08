import { useState } from 'react';

interface UseParticipantsOptions {
  baseName?: string;
  count?: number;
}

const useParticipants = (options: UseParticipantsOptions = {}) => {
  const { baseName = 'duck', count = 5 } = options;

  const [participants, setParticipants] = useState(
    () => generateParticipants(baseName, count)
  );

  const regenerateParticipants = (newBaseName?: string, newCount?: number) => {
    setParticipants(generateParticipants(newBaseName || baseName, newCount || count));
  };

  return { participants, regenerateParticipants };
};

const generateParticipants = (
  baseName: string = 'duck',
  count: number = 5
) => {
  const participants: string[] = [];
  for (let i = 0; i < count; i++) {
    participants.push(`${baseName} ${i + 1}`);
  }
  return participants;
};

export default useParticipants;
