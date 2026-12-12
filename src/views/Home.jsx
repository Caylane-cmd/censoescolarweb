
import instituicoes from "../datasets/instituicoes_paraiba.json";
import { Card, Col, Container, Row } from "react-bootstrap";
import Carrossel from "../components/Carrossel";
import "./Home.css";

const Home = () => {
  // Imagens e informações do carrossel
  const itens = [
    {
      imgSrc:
        "https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      legenda: "Criança estudando feliz na escola.",
      titulo: "Estudo no IFPB desde cedo!",
      descricao: "Aluno estudando no IFPB e adorando aulas de Algoritmos.",
    },
    {
      imgSrc:
        "https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      legenda: "Crianças sendo mais felizes na escola.",
      titulo: "Faça atividades físicas na Escola",
      descricao: "Turma com boa saúde.",
    },
  ];

  // Selecionar as três instituições com mais matrículas
  const top3 = [...instituicoes]
    .sort(
      (a, b) =>
        Number(b.qt_mat_bas) - Number(a.qt_mat_bas)
    )
    .slice(0, 3);

  return (
    <Container>
      {/* CARROSSEL */}
      <Carrossel itensCarrossel={itens} />

      {/* CARDS DAS INSTITUIÇÕES */}
      <Row className="mt-4">
        {top3.map((instituicao, indice) => (
          <Col md={4} key={instituicao.co_entidade}>
            <Card className="mb-3">
              <Card.Body>
                <Card.Title>
                  {instituicao.no_entidade}
                </Card.Title>

                <Card.Text>
                  Município: {instituicao.no_municipio}
                </Card.Text>

                <Card.Text>
                  Matrículas:{" "}
                  {Number(instituicao.qt_mat_bas).toLocaleString("pt-BR")}
                </Card.Text>

                <Card.Text>
                  {indice + 1}º lugar
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default Home;
