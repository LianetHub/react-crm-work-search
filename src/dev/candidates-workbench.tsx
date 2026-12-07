import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import type { Scenario } from '@/shared/mocks/services';
export function CandidatesWorkbench() {
  const [scenario, setScenario] = useState<Scenario>('success');
  const queries = useQueryClient();
  if (runtime.mode !== 'mock') {
    return (
      <p className="crm-element crm-text">
        Стенд доступен только в режиме mock.
      </p>
    );
  }
  return (
    <main className="crm-element crm-main">
      <h1 className="crm-element crm-title">ДЕМО · сценарии списка</h1>
      <label className="crm-element crm-label">
        Сценарий списка
        <select
          className="crm-element crm-select crm-control"
          value={scenario}
          onChange={(event) => {
            const value = event.target.value as Scenario;
            setScenario(value);
            runtime.mock!.setScenario('candidates.list', value);
            runtime.mock!.release('candidates.list');
            queries.removeQueries({ queryKey: ['candidates'] });
          }}
        >
          {['success', 'loading', 'empty', 'error', 'offline'].map((value) => (
            <option className="crm-element crm-option" key={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <Link
        className="crm-element crm-link"
        to="/app/candidates?source=work&city=dnipro&q=Оператор"
      >
        Открыть список
      </Link>
    </main>
  );
}
