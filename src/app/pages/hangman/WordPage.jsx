import { useEffect, useId, useState, useTransition } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import WordService from "../../services/WordService";
import { errorMessage } from "../../services/apiError";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import { ROUTES } from "../../constants/routes";

import "../../css/pages/wordPage.css";

// Deep links arrive as /words/:page or /words?page=N; both forms resolve
// to the same page number, defaulting to 1 for anything invalid.
const parsePage = (value) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
};

const WordPage = () => {
  const [words, setWords] = useState([]);
  const [wordName, setWordName] = useState("");
  const [level, setLevel] = useState("");
  const { page: routePage } = useParams();
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(() => parsePage(routePage ?? searchParams.get("page")));
  const [pageCount, setPageCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const navigate = useNavigate();
  const wordNameId = useId();
  const levelId = useId();

  // Keep the displayed page in sync when the URL changes behind the
  // component's back (browser back/forward, pasted deep link).
  useEffect(() => {
    const urlPage = parsePage(routePage ?? searchParams.get("page"));
    setPage((prev) => (prev === urlPage ? prev : urlPage));
  }, [routePage, searchParams]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError("");
    WordService.getWordsByPage(page)
      .then(({ words, pageCount }) => {
        if (!cancelled) {
          setWords(words);
          setPageCount(pageCount);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(errorMessage(err, "Could not load the words."));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const handleDeleteWord = async (deletedWordName) => {
    try {
      await WordService.deleteWord(deletedWordName);
      setWords((prev) => prev.filter((word) => word.wordName !== deletedWordName));
    } catch (err) {
      setError(errorMessage(err, "Could not delete the word."));
    }
  };

  const handleCreateWord = async (event) => {
    event.preventDefault();
    try {
      await WordService.createWord(wordName, level);
    } catch (err) {
      setError(errorMessage(err, "Could not add the word."));
      return;
    }
    // Go back to the first page through the URL so the sync effect and
    // the fetch effect both see the change.
    navigate({ pathname: ROUTES.WORDS, search: "?page=1" });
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
      {error && <ErrorState message={error} />}
      {isLoading ? (
        <LoadingState message="Loading words…" />
      ) : (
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
      )}
    </div>
  );
};

export default WordPage;
