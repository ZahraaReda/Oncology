import { useState } from 'react';
import { BsPeopleFill } from 'react-icons/bs';
import { FiChevronRight, FiFilter, FiPlus, FiSearch } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Field from '../ui/Field';
import { EmptyState, ErrorState, Loading } from '../ui/States';

/** Search and filters live in the URL (?q=&gender=&risk=), so they survive reloads. */
export default function PatientList({ result, selectedId, onAdd }) {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const { data, error, loading, reload } = result;
  const filtered = ['q', 'gender', 'risk'].some((k) => params.get(k));

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <section className="patient-list card">
      <h2><BsPeopleFill aria-hidden /> My Patients {data && `(${data.total})`}</h2>
      <div className="list-tools">
        <div className="control">
          <FiSearch className="control-icon" aria-hidden />
          <input type="search" aria-label="Search by name" placeholder="Search by name..." maxLength={80}
            value={params.get('q') || ''} onChange={(e) => setParam('q', e.target.value)} />
        </div>
        <button type="button" className="btn btn-outline" aria-expanded={showFilters}
          onClick={() => setShowFilters(!showFilters)}>
          <FiFilter aria-hidden /> Filter
        </button>
      </div>

      {showFilters && (
        <div className="filters">
          <Field label="Gender" type="select" value={params.get('gender') || ''} onChange={(e) => setParam('gender', e.target.value)}>
            <option value="">All</option><option>Female</option><option>Male</option>
          </Field>
          <Field label="Latest risk" type="select" value={params.get('risk') || ''} onChange={(e) => setParam('risk', e.target.value)}>
            <option value="">All</option><option>High</option><option>Medium</option><option>Low</option>
          </Field>
        </div>
      )}

      {error ? <ErrorState message={error.message} onRetry={reload} />
        : !data ? <Loading />
          : data.patients.length === 0 ? (
            <EmptyState>{filtered ? 'No patients match your search.' : 'You have no patients yet.'}</EmptyState>
          ) : (
            <ul aria-busy={loading}>
              {data.patients.map((p) => (
                <li key={p.id}>
                  <Link to={{ pathname: `/patients/${p.id}`, search: params.toString() }}
                    className={String(p.id) === selectedId ? 'active' : ''}>
                    <Avatar name={p.name} src={p.photoUrl} />
                    <span><b>{p.name}</b><small>ID: {p.code} • {p.age} years</small></span>
                    <FiChevronRight aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}

      <button type="button" className="btn btn-outline btn-block" onClick={onAdd}><FiPlus aria-hidden /> Add Patient</button>
    </section>
  );
}
