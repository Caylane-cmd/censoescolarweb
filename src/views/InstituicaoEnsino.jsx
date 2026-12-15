
import { useEffect, useState } from "react";
import {
  Button,
  Col,
  Container,
  Form,
  Modal,
  Row,
  Table,
} from "react-bootstrap";

import { FaTrash, FaSearch, FaPlus } from "react-icons/fa";

const API_URL = "http://localhost:5000";

const formularioInicial = {
  no_entidade: "",
  co_entidade: "",
  no_uf: "",
  sg_uf: "",
  co_uf: "",
  no_municipio: "",
  co_municipio: "",
  nu_ano_censo: "",
  qt_mat_bas: "",
};

// Converte a quantidade de matrículas em número
function converterMatriculas(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return 0;
  }

  if (typeof valor === "number") {
    return valor;
  }

  const numero = String(valor).trim().replace(/\./g, "").replace(",", ".");
  return Number(numero) || 0;
}

// Ordena as instituições e seleciona somente as dez primeiras
function calcularTop10(lista) {
  return [...lista]
    .sort(
      (a, b) =>
        converterMatriculas(b.qt_mat_bas) -
        converterMatriculas(a.qt_mat_bas)
    )
    .slice(0, 10);
}

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function InstituicaoEnsino() {
  const [instituicoes, setInstituicoes] = useState([]);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);

  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState([]);
  const [pesquisou, setPesquisou] = useState(false);

  const [mostrarModal, setMostrarModal] = useState(false);
  const [ufSelecionada, setUfSelecionada] = useState("");
  const [municipioSelecionado, setMunicipioSelecionado] = useState("");

  const [formulario, setFormulario] = useState(formularioInicial);
  const [carregando, setCarregando] = useState(true);

  // Carregar os dados da API
  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const [
          respostaInstituicoes,
          respostaEstados,
          respostaMunicipios,
        ] = await Promise.all([
          fetch(`${API_URL}/instituicoesensino`),
          fetch(`${API_URL}/estados`),
          fetch(`${API_URL}/municipios`),
        ]);

        if (
          !respostaInstituicoes.ok ||
          !respostaEstados.ok ||
          !respostaMunicipios.ok
        ) {
          throw new Error("Não foi possível buscar os dados.");
        }

        const dadosInstituicoes = await respostaInstituicoes.json();
        const dadosEstados = await respostaEstados.json();
        const dadosMunicipios = await respostaMunicipios.json();

        if (!ativo) return;

        setInstituicoes(dadosInstituicoes);
        setEstados(dadosEstados);
        setMunicipios(dadosMunicipios);
      } catch (erro) {
        if (ativo) {
          console.error("Erro ao carregar dados:", erro);
          alert("Não foi possível carregar os dados da API.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, []);

  // Calcular o Top 10 a partir de todas as instituições
  const top10 = calcularTop10(instituicoes);

  // Pesquisar instituição
  const handleBuscar = (e) => {
    e.preventDefault();

    const termo = normalizarTexto(busca.trim());

    if (!termo) {
      setResultados([]);
      setPesquisou(false);
      return;
    }

    const encontrados = instituicoes.filter((instituicao) =>
      normalizarTexto(instituicao.no_entidade).includes(termo)
    );

    setResultados(encontrados);
    setPesquisou(true);
  };

  // Excluir instituição
  const handleExcluir = async (id) => {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir esta instituição?"
    );

    if (!confirmar) return;

    try {
      const resposta = await fetch(
        `${API_URL}/instituicoesensino/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!resposta.ok) {
        throw new Error("Erro ao excluir instituição.");
      }

      setInstituicoes((anteriores) =>
        anteriores.filter(
          (instituicao) => instituicao.id !== id
        )
      );

      setResultados((anteriores) =>
        anteriores.filter(
          (instituicao) => instituicao.id !== id
        )
      );

      alert("Instituição excluída com sucesso!");
    } catch (erro) {
      console.error("Erro ao excluir:", erro);
      alert("Não foi possível excluir a instituição.");
    }
  };

  // Atualizar os campos do formulário
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  // Selecionar UF
  const handleSelecionarUF = (e) => {
    const codigo = e.target.value;

    setUfSelecionada(codigo);
    setMunicipioSelecionado("");

    const estado = estados.find(
      (item) => String(item.id) === codigo
    );

    setFormulario((anterior) => ({
      ...anterior,
      no_uf: estado ? estado.nome : "",
      sg_uf: estado ? estado.sigla : "",
      co_uf: estado ? String(estado.id) : "",
      no_municipio: "",
      co_municipio: "",
    }));
  };

  // Selecionar município
  const handleSelecionarMunicipio = (e) => {
    const codigo = e.target.value;

    setMunicipioSelecionado(codigo);

    const municipio = municipios.find(
      (item) => String(item.id) === codigo
    );

    setFormulario((anterior) => ({
      ...anterior,
      no_municipio: municipio ? municipio.nome : "",
      co_municipio: municipio ? String(municipio.id) : "",
    }));
  };

  // Fechar e limpar o formulário
  const handleFecharModal = () => {
    setMostrarModal(false);
    setFormulario(formularioInicial);
    setUfSelecionada("");
    setMunicipioSelecionado("");
  };

  // Cadastrar instituição
  const handleCadastrar = async (e) => {
    e.preventDefault();

    const novaInstituicao = {
      ...formulario,
      co_entidade: Number(formulario.co_entidade),
      co_uf: Number(formulario.co_uf),
      co_municipio: Number(formulario.co_municipio),
      nu_ano_censo: Number(formulario.nu_ano_censo),
      qt_mat_bas: Number(formulario.qt_mat_bas),
    };

    try {
      const resposta = await fetch(
        `${API_URL}/instituicoesensino`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(novaInstituicao),
        }
      );

      if (!resposta.ok) {
        throw new Error("Erro ao cadastrar instituição.");
      }

      const instituicaoSalva = await resposta.json();

      setInstituicoes((anteriores) => [
        ...anteriores,
        instituicaoSalva,
      ]);

      alert("Instituição cadastrada com sucesso!");

      handleFecharModal();
    } catch (erro) {
      console.error("Erro ao cadastrar:", erro);
      alert("Não foi possível cadastrar a instituição.");
    }
  };

  // Filtrar municípios conforme a UF escolhida
  const municipiosFiltrados = municipios.filter(
    (municipio) =>
      String(municipio.uf_id) === ufSelecionada
  );

  // Montar tabela de instituições
  const renderTabela = (lista) => (
    <Table striped bordered hover responsive>
      <thead>
        <tr>
          <th>Código</th>
          <th>Instituição</th>
          <th>UF</th>
          <th>Município</th>
          <th>Ano</th>
          <th>Matrículas</th>
          <th>Ação</th>
        </tr>
      </thead>

      <tbody>
        {lista.length > 0 ? (
          lista.map((instituicao) => (
            <tr key={instituicao.id}>
              <td>{instituicao.co_entidade}</td>
              <td>{instituicao.no_entidade}</td>
              <td>{instituicao.sg_uf}</td>
              <td>{instituicao.no_municipio}</td>
              <td>{instituicao.nu_ano_censo}</td>
              <td>
                {converterMatriculas(instituicao.qt_mat_bas)}
              </td>
              <td>
                <Button
                  variant="danger"
                  size="sm"
                  title="Excluir instituição"
                  onClick={() => handleExcluir(instituicao.id)}
                >
                  <FaTrash />
                </Button>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="7" className="text-center">
              Nenhuma instituição encontrada.
            </td>
          </tr>
        )}
      </tbody>
    </Table>
  );

  return (
    <Container className="my-4">
      <h2 className="mb-4">Instituições de Ensino</h2>

      {/* Pesquisa e cadastro */}
      <Form onSubmit={handleBuscar} className="mb-4">
        <Row className="align-items-center">
          <Col>
            <Form.Control
              type="text"
              placeholder="Pesquisar instituição..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </Col>

          <Col xs="auto">
            <Button
              type="submit"
              variant="primary"
              title="Buscar instituição"
              aria-label="Buscar instituição"
            >
              <FaSearch />
            </Button>
          </Col>

          <Col xs="auto">
            <Button
              type="button"
              variant="success"
              title="Cadastrar instituição"
              aria-label="Cadastrar instituição"
              onClick={() => setMostrarModal(true)}
            >
              <FaPlus />
            </Button>
          </Col>
        </Row>
      </Form>

      {carregando ? (
        <p>Carregando instituições...</p>
      ) : (
        <>
          {/* Top 10 */}
          <h4 className="mb-3">
            Top 10 instituições com mais matrículas
          </h4>

          {renderTabela(top10)}

          {/* Pesquisa */}
          {pesquisou && (
            <>
              <h4 className="mt-4 mb-3">
                Resultados da pesquisa
              </h4>

              {renderTabela(resultados)}
            </>
          )}
        </>
      )}

      {/* Modal de cadastro */}
      <Modal
        show={mostrarModal}
        onHide={handleFecharModal}
        size="lg"
        centered
      >
        <Form onSubmit={handleCadastrar}>
          <Modal.Header closeButton>
            <Modal.Title>
              Cadastrar instituição de ensino
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nome da instituição</Form.Label>
              <Form.Control
                name="no_entidade"
                value={formulario.no_entidade}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Código da instituição</Form.Label>
              <Form.Control
                name="co_entidade"
                type="number"
                value={formulario.co_entidade}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>UF</Form.Label>
                  <Form.Select
                    value={ufSelecionada}
                    onChange={handleSelecionarUF}
                    required
                  >
                    <option value="">Selecione a UF</option>

                    {estados.map((estado) => (
                      <option
                        key={estado.id}
                        value={estado.id}
                      >
                        {estado.nome}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Município</Form.Label>
                  <Form.Select
                    value={municipioSelecionado}
                    onChange={handleSelecionarMunicipio}
                    disabled={!ufSelecionada}
                    required
                  >
                    <option value="">
                      Selecione o município
                    </option>

                    {municipiosFiltrados.map((municipio) => (
                      <option
                        key={municipio.id}
                        value={municipio.id}
                      >
                        {municipio.nome}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nome da UF</Form.Label>
                  <Form.Control
                    value={formulario.no_uf}
                    readOnly
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Sigla da UF</Form.Label>
                  <Form.Control
                    value={formulario.sg_uf}
                    readOnly
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Código da UF</Form.Label>
                  <Form.Control
                    value={formulario.co_uf}
                    readOnly
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nome do município</Form.Label>
                  <Form.Control
                    value={formulario.no_municipio}
                    readOnly
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Código do município</Form.Label>
                  <Form.Control
                    value={formulario.co_municipio}
                    readOnly
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ano do censo</Form.Label>
                  <Form.Control
                    name="nu_ano_censo"
                    type="number"
                    value={formulario.nu_ano_censo}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Quantidade de matrículas</Form.Label>
                  <Form.Control
                    name="qt_mat_bas"
                    type="number"
                    value={formulario.qt_mat_bas}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              type="button"
              onClick={handleFecharModal}
            >
              Cancelar
            </Button>

            <Button variant="success" type="submit">
              Cadastrar
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default InstituicaoEnsino;
