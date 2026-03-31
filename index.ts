// i wanna craete a employe class define employe attributes i will craete function that will print employes details 
export type Gender='male'|'female';



class Employee{
    id?:number;
    name:string;
    position: string;
    salary:number;
    gender:Gender;


    constructor(name:string,position:string,salary:number,gender:Gender,id?:number){
        this.id=id;
        this.name=name;
        this.position=position;
        this.salary=salary;
        this.gender=gender;

        }

    getDetails(): string {
         const idDisplay=this.id!==undefined? this.id:"N/A";
         return `ID :${idDisplay},name:${this.name},Position:${this.position},salary:${this.salary},Gender:${this.gender}`;
    }    
}
export default Employee;




// main ts file

const emp1=new Employee('kiran','Manger',90000,'male',101);
console.log(emp1.getDetails());