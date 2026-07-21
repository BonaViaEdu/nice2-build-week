import bedroom from "./assets/rooms/bedroom.webp";
import livingRoom from "./assets/rooms/living-room.webp";
import materialsRoom from "./assets/rooms/materials-room.webp";
import study from "./assets/rooms/study.webp";
import vault from "./assets/rooms/vault.webp";
import type { View } from "./types";

export const roomImages: Record<View, string> = {
  home: livingRoom,
  review: study,
  records: bedroom,
  sources: materialsRoom,
  governance: vault,
};
