# Suzuka Veículos — Sistema de Locação de Veículos

## Sobre o projeto

O Suzuka Veículos é um sistema web desenvolvido para o gerenciamento de uma locadora de veículos, permitindo administrar a frota, os clientes, as manutenções e todo o processo de locação e devolução.


## Desenvolvedores

- Andressa Ferreira

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- React Router
- Bootstrap
- Axios
- JSON Server
- Git e GitHub

## Funcionalidades

- Cadastro, consulta, edição e exclusão de marcas.
- Gerenciamento de categorias e valores de diárias.
- Cadastro de modelos vinculados a marcas e categorias.
- Gerenciamento da frota de veículos.
- Cadastro e gerenciamento de clientes.
- Registro e consulta do histórico de manutenções.
- Abertura de locações com cálculo automático do valor.
- Geração automática de contratos.
- Registro de vistorias de retirada e devolução.
- Finalização de locações e atualização da quilometragem.
- Registro de múltiplos pagamentos.
- Emissão simulada de notas fiscais.
- Consulta de locações por cliente e status.
- Visualização detalhada das locações.
- Consulta da disponibilidade dos veículos.

## Regras de negócio

- Um veículo não pode possuir mais de uma locação aberta simultaneamente.
- A data de devolução prevista deve ser posterior à data de retirada.
- Clientes com CNH vencida não podem realizar locações.
- A quilometragem de devolução não pode ser inferior à quilometragem de retirada.
- Notas fiscais somente podem ser emitidas para locações finalizadas, sendo permitida apenas uma nota por locação.
- Registros com dependências não podem ser excluídos.
- CPF, CNH, placa e chassi devem ser únicos em suas respectivas entidades.

## Arquitetura

O projeto utiliza uma arquitetura organizada em camadas, separando os componentes de interface, os modelos de dados, as páginas e os serviços responsáveis pela comunicação com a API.

```text
src/
├── components/
├── models/
├── pages/
├── service/
├── App.tsx
└── main.tsx

db.json
package.json
README.md
```

A pasta `components` contém componentes reutilizáveis da interface. A pasta `models` contém as interfaces, tipos e valores iniciais das entidades. A pasta `pages` reúne as telas do sistema, enquanto a pasta `service` concentra as operações de comunicação com a API e as validações de negócio.

## Como executar o projeto

### Pré-requisitos

- Node.js
- npm
- Git

### Instalação

Clone o repositório:

```bash
git clone https://github.com/andressa-ferreira88/sistemas_de_locacao_veiculos-.git
```

Acesse a pasta do projeto e instale as dependências:

```bash
cd sistemas_de_locacao_veiculos-/carros
npm install
```

### Executando a API

Em um terminal, execute:

```bash
npm run server
```

A API estará disponível em:

http://localhost:3001

### Executando o frontend

Em outro terminal, execute:

```bash
npm run dev
```

A aplicação estará disponível, por padrão, em:

http://localhost:5173

### Verificação do código

Para verificar a compilação e a qualidade do código:

```bash
npm run build
npm run lint
```

## Telas do sistema

### Tela inicial

![Tela inicial](carros/public/telainicial_suzukaveiculos.png)

### Marcas

![Marcas](carros/public/marca_suzukaveiculos.png)

### Categorias

![Categorias](carros/public/categoria_suzukaveiculos.png)

### Cadastro de categoria

![Cadastro de categoria](carros/public/cadastrar_suzukav.png)

### Modelos

![Modelos](carros/public/modelos.png)

### Veículos

![Veículos](carros/public/veiculos.png)

### Clientes

![Clientes](carros/public/clientes.png)

### Manutenções

![Manutenções](carros/public/manuten%C3%A7oes.png)

### Locações

![Locações](carros/public/loc.png)

### Detalhes da locação

![Detalhes da locação](carros/public/loca%C3%A7ao.png)
