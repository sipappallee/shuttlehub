import Hero from "@/components/Hero";
import LatestArticle from "@/components/LatestArticle";
import PlayersSpotlight from "@/components/PlayersSpotlight";
import Footer from "@/components/Footer";
import MatchResults from "@/components/matchresults";

//   {
//     rank: 1,
//     name: "Shi Yuqi",
//     country: "China",
//     points: "92,541",
//     image: "/players/shi-yu-qi.jpg",
//   },
//   {
//     rank: 2,
//     name: "Kunlavut Vitidsarn",
//     country: "Thailand",
//     points: "91,226",
//     image: "/players/kunlavut.jpg",
//   },
//   {
//     rank: 3,
//     name: "Jonatan Christie",
//     country: "Indonesia",
//     points: "89,821",
//     image: "/players/jonatan.jpg",
//   },
//   {
//     rank: 4,
//     name: "Anders Antonsen",
//     country: "Denmark",
//     points: "87,093",
//     image: "/players/antonsen.jpg",
//   },
//   {
//     rank: 5,
//     name: "Christo Popov",
//     country: "France",
//     points: "67,002",
//     image: "/players/popov.jpg",
//   },
// ];

// const matches = [
//   {
//     tournament: "Indonesia Open 2026",
//     players: "Victor Axelsen",
//     opponent: "Jonatan Christie",
//     score: "21 - 17",
//   },
//   {
//     tournament: "Indonesia Open 2026",
//     players: "Akane Yamaguchi",
//     opponent: "An Se-young",
//     score: "18 - 21",
//   },
//   {
//     tournament: "Japan Open 2026",
//     players: "Lee Zii Jia",
//     opponent: "Kunlavut Vitidsarn",
//     score: "21 - 19",
//   },
// ];

export default function HomePage() {
  return (
    <main>
      <Hero />
      <LatestArticle />
      <PlayersSpotlight />
      <MatchResults />
      <Footer />
    </main>
  );
}