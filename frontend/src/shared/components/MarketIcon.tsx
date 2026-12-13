import { Image } from "expo-image";
const icons = {
  School: require("../../../assets/home/School.svg"),
  Notifications: require("../../../assets/home/Notifications.svg"),
  School1: require("../../../assets/home/School1.svg"),
  Search: require("../../../assets/home/Search.svg"),
  FilterList: require("../../../assets/home/FilterList.svg"),
  Book: require("../../../assets/home/Book.svg"),
  Devices: require("../../../assets/home/Devices.svg"),
  Book1: require("../../../assets/home/Book1.svg"),
  Devices1: require("../../../assets/home/Devices1.svg"),
  Edit: require("../../../assets/home/Edit.svg"),
  Checkroom: require("../../../assets/home/Checkroom.svg"),
  Chair: require("../../../assets/home/Chair.svg"),
  Kitchen: require("../../../assets/home/Kitchen.svg"),
  DirectionsBike: require("../../../assets/home/DirectionsBike.svg"),
  Category: require("../../../assets/home/Category.svg"),
  Sort: require("../../../assets/home/Sort.svg"),
  Favorite: require("../../../assets/home/Favorite.svg"),
  Home: require("../../../assets/home/Home.svg"),
  Favorite1: require("../../../assets/home/Favorite1.svg"),
  AddCircle: require("../../../assets/home/AddCircle.svg"),
  Chat: require("../../../assets/home/Chat.svg"),
  Person: require("../../../assets/home/Person.svg"),
};
export type Glyph = keyof typeof icons;
export function MarketIcon({ name, tint }: { name: Glyph; tint?: string }) {
  const size =
    name === "School"
      ? 32
      : name === "School1" || name === "Favorite"
        ? 20
        : 24;
  return (
    <Image
      accessible={false}
      source={icons[name]}
      contentFit="contain"
      tintColor={tint}
      style={{ width: size, height: size }}
    />
  );
}
