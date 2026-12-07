import { Link } from 'react-router-dom';
import { runtime } from '@/app/runtime';
import type { Operation, Scenario } from '@/shared/mocks/services';
export function CandidateCardWorkbench() {
  if (runtime.mode !== 'mock') {
    return (
      <p className="crm-element crm-text">
        Стенд доступен только в режиме mock.
      </p>
    );
  }
  const operations: Operation[] = [
    'candidates.detail',
    'candidates.status',
    'candidates.note',
    'candidates.setStatus',
    'candidates.setNote',
  ];
  return (
    <main className="crm-element crm-main">
      <h1 className="crm-element crm-title">ДЕМО · карточка кандидата</h1>
      {operations.map((operation) => (
        <label className="crm-element crm-label" key={operation}>
          {operation}
          <select
            className="crm-element crm-select crm-control"
            aria-label={operation}
            defaultValue="success"
            onChange={(event) => {
              runtime.mock!.setScenario(
                operation,
                event.target.value as Scenario,
              );
              runtime.mock!.release(operation);
            }}
          >
            {[
              'success',
              'loading',
              'error',
              'conflict',
              'offline',
              'forbidden',
            ].map((value) => (
              <option className="crm-element crm-option" key={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ))}
      <Link
        className="crm-element crm-link"
        to="/app/candidates/18?source=robotaua&page=2"
      >
        Открыть карточку
      </Link>
    </main>
  );
}
