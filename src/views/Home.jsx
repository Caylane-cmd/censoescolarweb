import instituicoes from "../datasets/top30_paraiba.json";
import { Card } from "react-bootstrap";
import { Col, Container, Row } from "react-bootstrap";
import Carrossel from "../components/Carrossel";
import "./Home.css";

const Home = () => {
  let itens = [
    {
      imgSrc:
        "https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      legenda: "Criança estudando feliz na escola.",
      titulo: "Estudo no IFPB desde cedo!",
      descricao: "Aluno estudano no IFPB e adorando aulas de Algoritmos.",
    },
    {
      imgSrc:
        "https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      legenda: "Crianças sendo mais felizes na escola.",
      titulo: "Faça atividades físicas na Escola",
      descricao: "Turma com boa saúde.",
    },
  ];
  console.log(instituicoes[0]);

  return (
    <Container>
      <Carrossel itensCarrossel={itens}></Carrossel>

      <Row className="mt-4">
        {instituicoes.slice(0, 3).map((instituicao, indice) => (
          <Col md={4} key={instituicao.CO_ENTIDADE}>
            <Card>
              <Card.Body>
                <Card.Title>{instituicao.NO_ENTIDADE}</Card.Title>

                <Card.Text>Município: {instituicao.NO_MUNICIPIO}</Card.Text>

                <Card.Text>Matrículas: {instituicao.QT_MAT_BAS}</Card.Text>

                <Card.Text>{indice + 1}º lugar</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default Home;
