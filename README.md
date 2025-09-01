# Landing Page - Delícia Express (Sistema de Pedidos Online)

Uma landing page completa para restaurante com sistema de pedidos online, carrinho de compras e integração com WhatsApp.

## 🚀 Funcionalidades Principais

### 🛒 Sistema de Carrinho
- **Adicionar Produtos**: Clique em "Adicionar" para incluir itens no carrinho
- **Controle de Quantidade**: Botões + e - para ajustar quantidades
- **Remover Itens**: Botão de lixeira para excluir produtos
- **Carrinho Lateral**: Sidebar deslizante com resumo do pedido
- **Persistência**: Carrinho salvo no localStorage do navegador

### 🍽️ Cardápio Interativo
- **Filtros por Categoria**: Todos, Pratos Principais, Lanches, Bebidas, Sobremesas
- **Grid Responsivo**: Layout adaptável para todos os dispositivos
- **Imagens dos Pratos**: Fotos atrativas com efeito hover
- **Preços Destacados**: Valores em destaque com formatação brasileira

### 📋 Formulário de Checkout Completo
- **Dados Pessoais**: Nome e telefone com validação
- **Endereço de Entrega**: Formulário completo com busca automática por CEP
- **Formas de Pagamento**: Dinheiro, Cartão e PIX
- **Campo de Troco**: Aparece automaticamente ao selecionar "Dinheiro"
- **Observações**: Campo livre para comentários do cliente

### 📱 Integração com WhatsApp
- **Envio Automático**: Pedido formatado e enviado via WhatsApp
- **Mensagem Estruturada**: Inclui todos os dados do pedido
- **Número Configurável**: Fácil alteração do número do restaurante
- **Formato Profissional**: Mensagem organizada e legível

## 📁 Estrutura de Arquivos

```
restaurante-pedidos/
├── index.html          # Página principal
├── styles.css          # Estilos CSS responsivos
├── script.js           # Funcionalidades JavaScript
├── assets/
│   ├── images/         # Imagens dos pratos
│   │   ├── prato1.jpg
│   │   ├── prato2.png
│   │   └── prato3.jpg
│   └── icons/          # Ícones da interface
│       └── cart.png
└── README.md           # Este arquivo
```

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica e acessível
- **CSS3**: Design moderno com Flexbox e Grid
- **JavaScript ES6+**: Funcionalidades interativas
- **Font Awesome**: Ícones vetoriais
- **Google Fonts**: Tipografia Poppins
- **ViaCEP API**: Busca automática de endereços

## 🎨 Design e UX

### Paleta de Cores
- **Primária**: `#ff6b35` (Laranja vibrante)
- **Secundária**: `#2c3e50` (Azul escuro)
- **Sucesso**: `#27ae60` (Verde)
- **Perigo**: `#e74c3c` (Vermelho)
- **WhatsApp**: `#25d366` (Verde WhatsApp)

### Características Visuais
- **Design Responsivo**: Funciona em todos os dispositivos
- **Animações Suaves**: Transições e efeitos visuais
- **Interface Intuitiva**: Navegação clara e objetiva
- **Feedback Visual**: Notificações e estados de loading

## 📱 Responsividade

### Breakpoints
- **Desktop**: 1200px+
- **Tablet**: 768px - 1199px
- **Mobile**: 320px - 767px

### Adaptações Mobile
- Carrinho ocupa tela inteira
- Formulário em coluna única
- Botões otimizados para touch
- Menu de filtros em linha única

## ⚙️ Configuração

### Número do WhatsApp
Para alterar o número do restaurante, edite a linha 445 no arquivo `script.js`:

```javascript
const whatsappNumber = '5511999998888'; // Seu número aqui
```

### Personalização de Pratos
Para adicionar/editar pratos, modifique a seção do cardápio no `index.html` e adicione as imagens correspondentes na pasta `assets/images/`.

### Estilos Personalizados
As variáveis CSS estão no início do arquivo `styles.css` para fácil customização:

```css
:root {
    --primary-color: #ff6b35;
    --secondary-color: #2c3e50;
    /* ... outras variáveis */
}
```

## 🚀 Como Usar

1. **Abrir a Página**: Abra `index.html` em qualquer navegador moderno
2. **Navegar pelo Cardápio**: Use os filtros para encontrar produtos
3. **Adicionar ao Carrinho**: Clique em "Adicionar" nos pratos desejados
4. **Visualizar Carrinho**: Clique no ícone do carrinho no header
5. **Finalizar Pedido**: Clique em "Finalizar Pedido" no carrinho
6. **Preencher Dados**: Complete o formulário de checkout
7. **Enviar via WhatsApp**: Clique no botão verde para enviar

## 📋 Funcionalidades Detalhadas

### Sistema de Notificações
- Confirmação ao adicionar itens
- Alertas de validação de formulário
- Feedback de ações do usuário
- Auto-dismiss após 5 segundos

### Validações de Formulário
- **Campos Obrigatórios**: Verificação em tempo real
- **Formato de Email**: Validação com regex
- **Formato de Telefone**: Máscara automática
- **CEP**: Busca automática de endereço
- **Forma de Pagamento**: Seleção obrigatória

### Busca de CEP
- Integração com API ViaCEP
- Preenchimento automático de endereço
- Tratamento de erros
- Feedback visual durante busca

### Carrinho Inteligente
- Agrupamento de itens iguais
- Cálculo automático de totais
- Persistência entre sessões
- Controles de quantidade intuitivos

## 🔧 Personalização Avançada

### Adicionar Novos Pratos
1. Adicione a imagem em `assets/images/`
2. Crie um novo `.menu-item` no HTML
3. Configure o `data-category` apropriado
4. Ajuste a função `addToCart()` com novo ID

### Modificar Categorias
1. Edite os botões de filtro no HTML
2. Atualize os `data-category` dos pratos
3. Ajuste a função `filterMenu()` se necessário

### Customizar Mensagem do WhatsApp
Edite a função `sendToWhatsApp()` no arquivo `script.js` para personalizar o formato da mensagem.

## 📞 Suporte e Contato

Para dúvidas sobre implementação ou customização:
- Verifique o console do navegador para logs de debug
- Teste em diferentes dispositivos e navegadores
- Valide o número do WhatsApp antes de usar

## 🔒 Segurança e Privacidade

- Dados salvos apenas localmente (localStorage)
- Nenhuma informação enviada para servidores externos
- Integração direta com WhatsApp (sem intermediários)
- Validação client-side para melhor UX

## 📈 Melhorias Futuras Sugeridas

- Integração com sistema de pagamento online
- Painel administrativo para gerenciar cardápio
- Sistema de cupons de desconto
- Histórico de pedidos do cliente
- Notificações push para status do pedido
- Integração com delivery próprio

---

**Desenvolvido para o Delícia Express - Sistema de Pedidos Online** 🍽️

*Pronto para receber pedidos e aumentar suas vendas!*

