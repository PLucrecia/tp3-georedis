# traigo la ultima imagen oficial de Node.js como base 
FROM node:latest 


# establezco el directorio de trabajo dentro del contenedor, donde se ejecutarán los comandos siguientes
WORKDIR /api  

# copio los archivos de mi proyecto al directorio de trabajo dentro del contenedor
COPY /api .   

# instalo las dependencias del proyecto
RUN npm install 

# expongo el puerto en el que se ejecutará la aplicación
EXPOSE 3000

# comando para iniciar la aplicación
CMD ["npm", "start"]
