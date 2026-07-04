import { useEffect, useState } from "react";

interface Weather {
  local_datetime: string;
  t: number;
  hu: number;
  weather_desc: string;
  ws: number;
  image: string;
}

export default function BMKG() {
  const [data, setData] = useState<Weather[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(
      "https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=12.71.01.1001"
    )
      .then((res) => res.json())
      .then((json) => {
        console.log("BMKG RAW:", json);

        const cuaca = json.data[0].cuaca.flat();

        setData(cuaca);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading cuaca Medan...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">
        Prakiraan Cuaca Medan
      </h1>

      <p className="text-gray-500 mb-6">
        Update setiap 3 jam (BMKG)
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.slice(0, 8).map((item, index) => (
          <div
            key={index}
            className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition"
          >
            <p className="text-sm text-gray-500">
              {new Date(item.local_datetime).toLocaleString()}
            </p>

            <img
              src={item.image}
              alt={item.weather_desc}
              className="w-12 h-12 mx-auto my-2"
            />

            <p className="text-lg font-semibold text-center">
              {item.weather_desc}
            </p>

            <p className="text-center">🌡 {item.t}°C</p>
            <p className="text-center">💧 {item.hu}%</p>
            <p className="text-center">💨 {item.ws} km/jam</p>
          </div>
        ))}
      </div>

      {/* WAJIB dari BMKG */}
      <p className="mt-6 text-sm text-gray-500 text-center">
        Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)
      </p>
    </div>
  );
}