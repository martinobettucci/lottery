import {Prize} from "../app/@types/Raffle.types";

interface RacerRankingProps {
  duckDurations: Record<string, number>;
  participantsMapping: Record<string, string>;
  prizes: Prize[];
}

const getRankingEmoticon = (rank: number) => {
  switch (rank) {
    case 1:
      return "🏆"; // Gold Trophy
    case 2:
      return "🎖"; // Silver Medal
    case 3:
      return "🏅"; // Bronze Medal
    default:
      return `${rank}`;
  }
};

const RaceRanking = ({ duckDurations, participantsMapping, prizes }: RacerRankingProps) => {

  const sortedDuckIds = Object.keys(duckDurations).sort(
    (a, b) => duckDurations[a] - duckDurations[b]
  );

  const podium = sortedDuckIds.slice(0, 3);
  const others = sortedDuckIds.slice(3);

  // Calculate dynamic column count for larger screens
  const getColumnCount = (count: number) => {
    if (count > 40) return 5; // Max 5 columns
    if (count > 30) return 4;
    if (count > 20) return 3;
    if (count > 10) return 2;
    return 1;
  };

  const columns = getColumnCount(others.length);

  // Check if the screen is mobile
  const isMobile = window.innerWidth <= 768;

  return (
    <div
      className="bg-white p-6 rounded-md shadow-lg"
      style={{
        width: "90%",
        maxWidth: "1000px",
        margin: "0 auto",
        maxHeight: "600px",
        overflowY: "auto", // Enable vertical scrolling
      }}
    >
      <h2 className="text-3xl font-bold mb-6 text-center">Podium</h2>
      {/* Podium */}
      <ul
        className={`flex flex-col items-center mb-8 ${
          isMobile ? "text-lg" : "text-4xl"
        }`}
      >
        {podium.map((duckId, index) => {
          const racerName = participantsMapping[duckId] || duckId;
          const fontSize = isMobile ? "text-lg" : "text-4xl"; // Slightly larger for mobile
          const color =
            index === 0
              ? "text-yellow-500"
              : index === 1
              ? "text-gray-400"
              : "text-orange-400";

          return (
            <li
              key={duckId}
              className={`${fontSize} font-bold mb-4 ${color} flex items-center`}
            >
              {getRankingEmoticon(index + 1)}{" "}
              <span className="ml-4 text-center">{racerName}</span>
              <span className="ml-4 text-center">{prizes[index]?.name}</span>
            </li>
          );
        })}
      </ul>
      {/* Other Participants */}
      {others.length > 0 && (
        <>
          {isMobile ? (
            <ul className="text-center text-xs">
              {others.map((duckId, index) => {
                const racerName = participantsMapping[duckId] || duckId;
                return (
                  <li key={duckId} className="mb-2">
                    <span className="font-bold">
                      #{index + 4} {racerName} {prizes[index + 4]?.name}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div
              className="grid gap-4"
              style={{
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {others.map((duckId, index) => (
                <div
                  key={duckId}
                  className="font-bold text-black flex items-center justify-center p-2 border rounded-md"
                  style={{
                    borderColor: "#ddd",
                    wordBreak: "break-word",
                  }}
                >
                  #{index + 4} <br />
                  {duckId}  <br />
                  {prizes[index + 4]?.name}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RaceRanking;
