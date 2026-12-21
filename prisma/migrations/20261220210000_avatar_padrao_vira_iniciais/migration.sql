-- Migration de dados (#1211): sem foto, o avatar mostra as iniciais do nome.
-- Troca por NULL só a imagem padrão que o cadastro gravava e o texto vazio;
-- fotos enviadas pelas pessoas não mudam.
UPDATE "User"
SET "avatar" = NULL
WHERE "avatar" = 'https://res.cloudinary.com/daxa1bpny/image/upload/v1755176016/default-avatar1_woxb42.png'
   OR "avatar" = '';
