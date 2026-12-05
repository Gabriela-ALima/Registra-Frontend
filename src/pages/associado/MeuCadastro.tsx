import React, { useState } from 'react';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { CampoFormulario } from './components/formulario/CampoFormulario';

interface DadosCadastroAssociado {
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  categoria: string;
  situacao: string;
  areaInteresse: string;
  disponibilidadeVoluntariado: string;
  dependentesTexto: string;
}

const DADOS_CADASTRO_MOCK: DadosCadastroAssociado = {
  nomeCompleto: 'Mariana Costa',
  email: 'mariana@exemplo.com',
  telefone: '(19) 99831-4240',
  cpf: '***.482.***-10',
  categoria: 'Titular',
  situacao: 'Ativo',
  areaInteresse: '',
  disponibilidadeVoluntariado: '',
  dependentesTexto: '',
};

export function MeuCadastro() {
  const [formData, setFormData] = useState<DadosCadastroAssociado>(DADOS_CADASTRO_MOCK);
  const [salvoComSucesso, setSalvoComSucesso] = useState(false);

  function atualizarCampo(
    campo: keyof DadosCadastroAssociado,
    valor: string
  ) {
    setFormData((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
    if (salvoComSucesso) {
      setSalvoComSucesso(false);
    }
  }

  function lidarComSalvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const listaDependentes = formData.dependentesTexto
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

    console.log('Dados atualizados do associado:', {
      ...formData,
      dependentes: listaDependentes,
    });

    setSalvoComSucesso(true);
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <form onSubmit={lidarComSalvar}>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Meu cadastro"
          titulo="Meu cadastro"
          subtitulo="Mantenha seus dados atualizados para facilitar o contato com a associação."
          acao={
            <>
              {salvoComSucesso && (
                <span className="text-xs font-medium text-teal-primary">
                  Alterações salvas
                </span>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors cursor-pointer"
              >
                <span aria-hidden="true">✓</span>
                <span>Salvar alterações</span>
              </button>
            </>
          }
        />

        <section className="bg-white rounded-lg border border-slate-200/80 p-6 sm:p-8 mt-7">
          <h2 className="text-sm font-bold text-teal-dark mb-6">
            Dados pessoais
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <CampoFormulario
              id="nome-completo"
              label="Nome completo"
              required
              value={formData.nomeCompleto}
              onChange={(valor) => atualizarCampo('nomeCompleto', valor)}
            />

            <CampoFormulario
              id="email-cadastro"
              label="E-mail"
              type="email"
              required
              value={formData.email}
              onChange={(valor) => atualizarCampo('email', valor)}
            />

            <CampoFormulario
              id="telefone-cadastro"
              label="Telefone"
              value={formData.telefone}
              onChange={(valor) => atualizarCampo('telefone', valor)}
            />

            <CampoFormulario
              id="cpf-cadastro"
              label="CPF"
              readOnly
              value={formData.cpf}
            />

            <CampoFormulario
              id="categoria-cadastro"
              label="Categoria"
              readOnly
              value={formData.categoria}
            />

            <CampoFormulario
              id="situacao-cadastro"
              label="Situação"
              readOnly
              value={formData.situacao}
            />

            <CampoFormulario
              id="area-interesse"
              label="Área de interesse"
              placeholder="Preencha este campo"
              value={formData.areaInteresse}
              onChange={(valor) => atualizarCampo('areaInteresse', valor)}
            />

            <CampoFormulario
              id="disponibilidade-voluntariado"
              label="Disponibilidade para voluntariado"
              placeholder="Preencha este campo"
              value={formData.disponibilidadeVoluntariado}
              onChange={(valor) =>
                atualizarCampo('disponibilidadeVoluntariado', valor)
              }
            />

            <CampoFormulario
              id="dependentes-cadastro"
              label="Dependentes"
              multiline
              rows={3}
              placeholder="Um nome por linha"
              value={formData.dependentesTexto}
              onChange={(valor) => atualizarCampo('dependentesTexto', valor)}
              className="md:col-span-2"
            />
          </div>
        </section>
      </form>

      <FooterAssociado />
    </div>
  );
}