import { Link } from 'react-router-dom';

interface CardResumoAssociadoProps {
  rotulo: string;
  valor: string | number;
  detalhe: string;
  to?: string;
  destaqueDetalhe?: boolean;
}

export function CardResumoAssociado({
  rotulo,
  valor,
  detalhe,
  to,
  destaqueDetalhe = true,
}: CardResumoAssociadoProps) {
  const classesCorDetalhe = destaqueDetalhe
    ? 'text-teal-primary'
    : 'text-slate-400';

  const classesBase =
    'bg-white rounded-lg border border-slate-200/80 p-5 transition-colors block';

  const conteudo = (
    <>
      <span className="text-[11px] text-slate-500 block">{rotulo}</span>
      <strong className="text-xl font-bold text-teal-dark block mt-2">
        {valor}
      </strong>
      <span className={`text-[11px] block mt-2 truncate ${classesCorDetalhe}`}>
        {detalhe}
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${classesBase} hover:border-slate-300`}>
        {conteudo}
      </Link>
    );
  }

  return <div className={classesBase}>{conteudo}</div>;
}