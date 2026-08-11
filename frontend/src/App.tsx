import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

function App() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Seekers Hope
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Frontend scaffold is running. API base URL: {apiBaseUrl}
        </Typography>
      </Box>
    </Container>
  );
}

export default App;
