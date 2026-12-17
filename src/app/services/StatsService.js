import axios from "axios";

const getAll = "/api/v1/stats";

class StatsService {
  async getAllStats() {
    return await axios.get(getAll).then((res) => res.data);
  }

  async getAllStatsByTitle(title) {
    return await axios.get(`${getAll}/${title}`).then((res) => res.data);
  }
}

export default new StatsService();
