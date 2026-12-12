
import { useState } from "react";
import {
  Button,
  Col,
  Container,
  Form,
  Row,
  Table,
} from "react-bootstrap";

import instituicoes from "../datasets/instituicoes_paraiba.json";

// Deixa o texto em minúsculo e remove acentos
const normalizar = (texto) => {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

const InstituicaoEnsino = () => {
  // Texto digitado na busca
  const [busca, setBusca] = useState("");

  // Escolas encontradas no JSON
  const [resultados, setResultados] = useState([]);

  // Escolas adicionadas à lista
  const [instituicoesAdicionadas, setInstituicoesAdicionadas] =
    useState([]);

  // Nome digitado no formulário manual
  const [nome, setNome] = useState("");

  // ORGANIZAR AS 10 INSTITUIÇÕES COM MAIS MATRÍCULAS
  const top10 = [...instituicoes]
    .sort(
      (a, b) =>
        Number(b.qt_mat_bas) - Number(a.qt_mat_bas)
    )
    .slice(0, 10);

  // BUSCAR ESCOLAS NO JSON
  const buscarHandleClick = () => {
    const textoBusca = normalizar(busca.trim());

    const escolasEncontradas = instituicoes.filter((instituicao) => {
      return normalizar(instituicao.no_entidade).includes(textoBusca);
    });

    setResultados(escolasEncontradas);
  };

  // ADICIONAR ESCOLA ENCONTRADA
  const adicionarHandleClick = (instituicao) => {
    setInstituicoesAdicionadas((listaAtual) => {
      const jaExiste = listaAtual.some(
        (escola) =>
          String(escola.co_entidade) ===
          String(instituicao.co_entidade)
      );

      if (jaExiste) {
        return listaAtual;
      }

      return [...listaAtual, instituicao];
    });
  };

  // REMOVER ESCOLA DA LISTA
  const removerHandleClick = async (codigo) => {
    const confirmou = window.confirm(
      "Tem certeza que deseja excluir esta instituição?"
    );

    if (!confirmou) {
      return;
    }

    try {
      const resposta = await fetch(
        `http://localhost:5000/instituicoesensino/${codigo}`,
        {
          method: "DELETE",
        }
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível excluir a instituição.");
      }

      setInstituicoesAdicionadas((listaAtual) =>
        listaAtual.filter(
          (escola) => String(escola.co_entidade) !== String(codigo)
        )
      );
    } catch (erro) {
      alert("Erro ao excluir a instituição. Tente novamente.");
      console.error(erro);
    }
  };

  // CADASTRAR UMA INSTITUIÇÃO MANUALMENTE
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!nome.trim()) {
      alert("Digite o nome da instituição!");
      return;
    }

    const novaInstituicao = {
      co_entidade: `manual-${Date.now()}`,
      no_entidade: nome.trim(),
      no_municipio: "Não informado",
      qt_mat_bas: 0,
    };

    setInstituicoesAdicionadas((listaAtual) => [
      ...listaAtual,
      novaInstituicao,
    ]);

    setNome("");
  };

  return (
    <Container className="my-4">
      <h2>Instituições de Ensino da Paraíba</h2>

      {/* RANKING DAS 10 INSTITUIÇÕES */}
      <h4 className="mt-4">
        Top 10 instituições com mais matrículas
      </h4>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Posição</th>
            <th>Instituição</th>
            <th>Município</th>
            <th>Total de matrículas</th>
          </tr>
        </thead>

        <tbody>
          {top10.map((instituicao, indice) => (
            <tr key={instituicao.co_entidade}>
              <td>{indice + 1}º</td>
              <td>{instituicao.no_entidade}</td>
              <td>{instituicao.no_municipio}</td>
              <td>
                {Number(instituicao.qt_mat_bas).toLocaleString("pt-BR")}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* BUSCA */}
      <h4 className="mt-4">Buscar instituições</h4>

      <Form
        onSubmit={(event) => {
          event.preventDefault();
          buscarHandleClick();
        }}
      >
        <Row className="mb-4">
          <Col xs={8} md={9}>
            <Form.Control
              type="text"
              placeholder="Digite o nome da escola"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />
          </Col>

          <Col>
            <Button type="submit">Buscar</Button>
          </Col>
        </Row>
      </Form>

      {/* RESULTADOS DA BUSCA */}
      <h4>Escolas encontradas</h4>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Município</th>
            <th>Matrículas</th>
            <th>Ação</th>
          </tr>
        </thead>

        <tbody>
          {resultados.map((instituicao) => (
            <tr key={instituicao.co_entidade}>
              <td>{instituicao.no_entidade}</td>
              <td>{instituicao.no_municipio}</td>
              <td>{instituicao.qt_mat_bas}</td>
              <td>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => adicionarHandleClick(instituicao)}
                >
                  Adicionar
                </Button>
              </td>
            </tr>
          ))}

          {resultados.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center">
                Nenhuma escola encontrada.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* FORMULÁRIO MANUAL */}
      <h4 className="mt-4">
        Cadastrar instituição manualmente
      </h4>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Nome da instituição</Form.Label>

          <Form.Control
            type="text"
            placeholder="Digite o nome da instituição"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
          />
        </Form.Group>

        <Button type="submit">Enviar</Button>
      </Form>

      {/* LISTA DE ESCOLAS ADICIONADAS */}
      <h4 className="mt-4">Instituições adicionadas</h4>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Município</th>
            <th>Matrículas</th>
            <th>Ação</th>
          </tr>
        </thead>

        <tbody>
          {instituicoesAdicionadas.map((instituicao) => (
            <tr key={instituicao.co_entidade}>
              <td>{instituicao.no_entidade}</td>
              <td>{instituicao.no_municipio}</td>
              <td>{instituicao.qt_mat_bas}</td>

              <td>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    removerHandleClick(instituicao.co_entidade)
                  }
                >
                  Remover
                </Button>
              </td>
            </tr>
          ))}

          {instituicoesAdicionadas.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center">
                Nenhuma instituição adicionada.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </Container>
  );
};

export default InstituicaoEnsino;
