
import { useEffect, useState } from "react";
import {
  Button,
  Col,
  Container,
  Form,
  Row,
  Table,
} from "react-bootstrap";

import { FaTrash, FaSearch } from "react-icons/fa";

const API_URL = "http://localhost:5000/instituicoesensino";

// Deixa o texto em minúsculo e remove os acentos
const normalizar = (texto) => {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

const InstituicaoEnsino = () => {
  const [instituicoes, setInstituicoes] = useState([]);
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState([]);
  const [pesquisou, setPesquisou] = useState(false);
  const [carregando, setCarregando] = useState(true);

  // CARREGAR INSTITUIÇÕES DA API
  useEffect(() => {
    const carregarInstituicoes = async () => {
      try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
          throw new Error("Erro ao carregar instituições.");
        }

        const dados = await resposta.json();

        setInstituicoes(dados);
      } catch (erro) {
        console.error(erro);
        alert("Não foi possível carregar as instituições.");
      } finally {
        setCarregando(false);
      }
    };

    carregarInstituicoes();
  }, []);

  // ORGANIZAR AS 10 INSTITUIÇÕES COM MAIS MATRÍCULAS
  const top10 = [...instituicoes]
    .sort(
      (a, b) =>
        Number(b.qt_mat_bas) - Number(a.qt_mat_bas)
    )
    .slice(0, 10);

  // BUSCAR INSTITUIÇÕES PELO NOME
  const buscarHandleClick = () => {
    const textoBusca = normalizar(busca.trim());

    const escolasEncontradas = instituicoes.filter(
      (instituicao) =>
        normalizar(instituicao.no_entidade).includes(textoBusca)
    );

    setResultados(escolasEncontradas);
    setPesquisou(true);
  };

  // EXCLUIR INSTITUIÇÃO
  const removerHandleClick = async (id) => {
    const confirmou = window.confirm(
      "Tem certeza que deseja excluir esta instituição?"
    );

    if (!confirmou) {
      return;
    }

    try {
      const resposta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!resposta.ok) {
        throw new Error("Não foi possível excluir a instituição.");
      }

      // Remove a instituição da lista principal
      setInstituicoes((listaAtual) =>
        listaAtual.filter(
          (instituicao) =>
            String(instituicao.id) !== String(id)
        )
      );

      // Remove a instituição dos resultados da busca
      setResultados((listaAtual) =>
        listaAtual.filter(
          (instituicao) =>
            String(instituicao.id) !== String(id)
        )
      );

      alert("Instituição excluída com sucesso!");
    } catch (erro) {
      console.error(erro);
      alert("Erro ao excluir a instituição. Tente novamente.");
    }
  };

  return (
    <Container className="my-4">
      <h2>Instituições de Ensino da Paraíba</h2>

      {/* CAMPO DE BUSCA */}
      <Form
        className="my-4"
        onSubmit={(event) => {
          event.preventDefault();
          buscarHandleClick();
        }}
      >
        <Row>
          <Col>
            <Form.Control
              type="text"
              placeholder="Digite o nome da instituição"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />
          </Col>

          <Col xs="auto">
            <Button type="submit">
              <FaSearch /> Buscar
            </Button>
          </Col>
        </Row>
      </Form>

      {/* TOP 10 INSTITUIÇÕES */}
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
            <th>Ação</th>
          </tr>
        </thead>

        <tbody>
          {carregando ? (
            <tr>
              <td colSpan="5" className="text-center">
                Carregando instituições...
              </td>
            </tr>
          ) : top10.length > 0 ? (
            top10.map((instituicao, indice) => (
              <tr key={instituicao.id}>
                <td>{indice + 1}º</td>
                <td>{instituicao.no_entidade}</td>
                <td>{instituicao.no_municipio}</td>
                <td>
                  {Number(instituicao.qt_mat_bas).toLocaleString("pt-BR")}
                </td>
                <td>
                  <Button
                    variant="danger"
                    size="sm"
                    title="Excluir instituição"
                    onClick={() =>
                      removerHandleClick(instituicao.id)
                    }
                  >
                    <FaTrash />
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="text-center">
                Nenhuma instituição cadastrada.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* RESULTADOS DA BUSCA */}
      {pesquisou && (
        <>
          <h4 className="mt-4">Resultados da busca</h4>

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
              {resultados.length > 0 ? (
                resultados.map((instituicao) => (
                  <tr key={instituicao.id}>
                    <td>{instituicao.no_entidade}</td>
                    <td>{instituicao.no_municipio}</td>
                    <td>{instituicao.qt_mat_bas}</td>
                    <td>
                      <Button
                        variant="danger"
                        size="sm"
                        title="Excluir instituição"
                        onClick={() =>
                          removerHandleClick(instituicao.id)
                        }
                      >
                        <FaTrash />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">
                    Nenhuma instituição encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </>
      )}
    </Container>
  );
};

export default InstituicaoEnsino;
