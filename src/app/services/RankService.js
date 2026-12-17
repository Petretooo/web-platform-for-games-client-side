import axios from "axios";

const getRankTopTen = "/api/v1/rank/topTen";
const getRankTopMonth = "/api/v1/rank/topMonth";

class RankService {
  async getRankTopTen() {
    return await axios.get(getRankTopTen).then((res) => res.data);
  }

  async getRankTopMonth() {
    return await axios.get(getRankTopMonth).then((res) => res.data);
  }
}

export default new RankService();
