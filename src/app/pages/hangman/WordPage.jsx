import { useEffect, useId, useState, useTransition } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useNavigate } from "react-router-dom";
import WordService from "../../services/WordService";
import { ROUTES } from "../../constants/routes";

import "../../css/pages/wordPage.css";

const WordPage = () => {
  const [words, setWords] = useState([]);
  const [wordName, setWordName] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [isPending, startTransition] = useTransition();
  const navigate = useNavigate();
  const wordNameId = useId();
  const levelId = useId();

  useEffect(() => {
    WordService.getWordsByPage(page).then(({ words, pageCount }) => {
      setWords(words);
      setPageCount(pageCount);
    });
  }, [page]);

  const handleDeleteWord = (deletedWordName) => {
    WordService.deleteWord(deletedWordName);
    setWords((prev) => prev.filter((word) => word.wordName !== deletedWordName));
  };

  const handleCreateWord = async (event) => {
    event.preventDefault();
    await WordService.createWord(wordName, level);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    startTransition(() => {
      setPage(nextPage);
      navigate({
        pathname: ROUTES.WORDS,
        search: `?page=${nextPage}`,
      });
    });
  };

  return (
    <div className="text-center">
      <AppNavbar />
      <form onSubmit={handleCreateWord}>
        <input value={page} type="hidden" id="pageInput" name="page" />
        <label htmlFor={wordNameId}>
          Enter word:
          <input
            value={wordName}
            onChange={(event) => setWordName(event.target.value)}
            type="text"
            className="wordNameInput"
            id={wordNameId}
            name="wordName"
          />
        </label>
        <label htmlFor={levelId}>
          Level of Difficulty:
          <input
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            type="text"
            className="levelInput"
            id={levelId}
            name="level"
          />
        </label>
        <button id="addWord" className="btn btn-lg btn-secondary" type="submit">
          Add Word
        </button>
      </form>
      <div className="row justify-content-center">
        <div className="col-auto">
          <table className="table table-striped table-hover">
            <thead className="thead-light">
              <tr>
                <th>Word</th>
                <th>Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {words &&
                words.map((word) => (
                  <tr key={word.wordId}>
                    <td>{word.wordName}</td>
                    <td>{word.levelDifficulty}</td>
                    <td>
                      <button
                        className="deleteWordButton"
                        onClick={() => handleDeleteWord(word.wordName)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          <ul className="pagination pagination-lg">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((nextPage) => (
              <li key={nextPage} className="page-item">
                <button
                  className={`page-link ${nextPage === page ? "activePageButton" : ""}`}
                  value={nextPage}
                  onClick={() => handlePageChange(nextPage)}
                  type="button"
                  disabled={isPending}
                >
                  {nextPage}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default WordPage;
